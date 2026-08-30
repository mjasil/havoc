"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { playerCodeToSyntheticEmail } from "@/lib/auth/player-email";

export type AuthActionState = {
  error: string | null;
};

/**
 * Admin login — plain email + password against Supabase Auth.
 * Whether this user is actually an admin is checked afterward via the
 * `admins` table (see requireAdmin) — a valid Supabase account alone
 * grants no special access.
 */
export async function adminLoginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: "Invalid email or password." };
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("id")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return { error: "This account is not authorized as an admin." };
  }

  redirect("/admin");
}

/**
 * Resolves whatever identifier a player typed — their Player ID
 * (HAV-1024), their eFootball ID, or the email they registered with —
 * to the synthetic login email Supabase Auth actually uses.
 *
 * eFootball ID is matched via the public `players` table (RLS allows
 * public read). Real email only exists on `registrations`, which is
 * admin-only under RLS, so that lookup needs the service-role client —
 * this never exposes registration data to the caller, it only uses it
 * internally to find which player the email belongs to.
 */
async function resolveLoginEmail(identifier: string): Promise<string | null> {
  const trimmed = identifier.trim();
  if (!trimmed) return null;

  // Looks like a Player ID already (HAV-1234) — use directly.
  if (/^HAV-\d+$/i.test(trimmed)) {
    return playerCodeToSyntheticEmail(trimmed);
  }

  const supabase = await createClient();

  // Try eFootball ID via the public players table.
  const { data: byEfootballId } = await supabase
    .from("players")
    .select("player_code")
    .ilike("efootball_id", trimmed)
    .maybeSingle();

  if (byEfootballId) {
    return playerCodeToSyntheticEmail(byEfootballId.player_code);
  }

  // Try their registered email — requires service-role since
  // registrations.email isn't publicly readable.
  if (trimmed.includes("@")) {
    try {
      const admin = createAdminClient();
      const { data: registration } = await admin
        .from("registrations")
        .select("id")
        .ilike("email", trimmed)
        .eq("status", "approved")
        .maybeSingle();

      if (registration) {
        const { data: player } = await admin
          .from("players")
          .select("player_code")
          .eq("registration_id", registration.id)
          .maybeSingle();
        if (player) return playerCodeToSyntheticEmail(player.player_code);
      }
    } catch {
      // Service-role unavailable — fall through to treating it as a
      // Player ID guess below, which will simply fail the login.
    }
  }

  // Last resort: maybe it's a Player ID without the exact format check
  // catching it (e.g. lowercase, extra spaces already trimmed above).
  return playerCodeToSyntheticEmail(trimmed);
}

/**
 * Player login — accepts a Player ID, eFootball ID, or registered email,
 * plus their password. Resolves to the synthetic login email server-side
 * and signs in via Supabase Auth.
 */
export async function playerLoginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const identifier = String(formData.get("playerCode") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!identifier || !password) {
    return { error: "Enter your Player ID, eFootball ID, or email, and your password." };
  }

  const loginEmail = await resolveLoginEmail(identifier);
  if (!loginEmail) {
    return { error: "Invalid Player ID, eFootball ID, email, or password." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  });

  if (error || !data.user) {
    return { error: "Invalid Player ID or password." };
  }

  const { data: player } = await supabase
    .from("players")
    .select("status")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();

  if (!player) {
    await supabase.auth.signOut();
    return { error: "This account is not linked to a player." };
  }

  if (player.status === "suspended") {
    await supabase.auth.signOut();
    return { error: "This account has been suspended. Contact the organizer." };
  }

  redirect("/player/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export type ChangePasswordState = { error: string | null; success: boolean };

/**
 * Lets a logged-in player change their own password. Uses the regular
 * session-bound client (not the service-role admin client) — Supabase
 * Auth's updateUser works for the currently authenticated user without
 * needing elevated privileges.
 */
export async function changeOwnPasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters.", success: false };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Passwords don't match.", success: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) {
    return { error: "Could not update password. Try logging in again.", success: false };
  }

  await supabase
    .from("players")
    .update({ must_change_password: false })
    .eq("auth_user_id", (await supabase.auth.getUser()).data.user?.id ?? "");

  return { error: null, success: true };
}

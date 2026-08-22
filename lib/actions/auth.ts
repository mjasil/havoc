"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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
 * Player login — takes a Player ID (e.g. HAV-1024) and password.
 * Resolves the synthetic email server-side and signs in via Supabase Auth.
 */
export async function playerLoginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const playerCode = String(formData.get("playerCode") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!playerCode || !password) {
    return { error: "Player ID and password are required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: playerCodeToSyntheticEmail(playerCode),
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

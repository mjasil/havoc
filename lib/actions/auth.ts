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

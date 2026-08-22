"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";

export type PlayerActionState = { error: string | null; success: boolean };
const EMPTY_STATE: PlayerActionState = { error: null, success: false };

export async function suspendPlayerAction(
  _prevState: PlayerActionState,
  formData: FormData
): Promise<PlayerActionState> {
  const { admin } = await requireAdmin();
  const playerId = String(formData.get("playerId") ?? "");
  if (!playerId) return { ...EMPTY_STATE, error: "Missing player id." };

  const supabase = await createClient();
  const { data: player } = await supabase
    .from("players")
    .select("status")
    .eq("id", playerId)
    .single();

  if (!player) return { ...EMPTY_STATE, error: "Player not found." };

  const nextStatus = player.status === "suspended" ? "active" : "suspended";

  const { error } = await supabase
    .from("players")
    .update({ status: nextStatus })
    .eq("id", playerId);

  if (error) return { ...EMPTY_STATE, error: "Could not update player status." };

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: nextStatus === "suspended" ? "suspend_player" : "unsuspend_player",
    entity_type: "player",
    entity_id: playerId,
    old_value: { status: player.status },
    new_value: { status: nextStatus },
  });

  revalidatePath(`/admin/players/${playerId}`);
  revalidatePath("/admin/players");
  return { error: null, success: true };
}

export type ResetPasswordState = {
  error: string | null;
  success: boolean;
  newPassword: string | null;
};
const EMPTY_RESET_STATE: ResetPasswordState = { error: null, success: false, newPassword: null };

function generatePassword(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export async function resetPlayerPasswordAction(
  _prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const { admin } = await requireAdmin();
  const playerId = String(formData.get("playerId") ?? "");
  if (!playerId) return { ...EMPTY_RESET_STATE, error: "Missing player id." };

  const supabase = await createClient();
  const { data: player } = await supabase
    .from("players")
    .select("auth_user_id, player_code")
    .eq("id", playerId)
    .single();

  if (!player?.auth_user_id) {
    return { ...EMPTY_RESET_STATE, error: "Player has no linked login." };
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch {
    return { ...EMPTY_RESET_STATE, error: "Server is missing SUPABASE_SERVICE_ROLE_KEY." };
  }

  const newPassword = generatePassword();
  const { error } = await adminClient.auth.admin.updateUserById(player.auth_user_id, {
    password: newPassword,
  });

  if (error) return { ...EMPTY_RESET_STATE, error: "Could not reset password." };

  await adminClient
    .from("players")
    .update({ must_change_password: true })
    .eq("id", playerId);

  await adminClient.from("audit_logs").insert({
    admin_id: admin.id,
    action: "reset_player_password",
    entity_type: "player",
    entity_id: playerId,
  });

  revalidatePath(`/admin/players/${playerId}`);
  return { error: null, success: true, newPassword };
}

export async function deletePlayerAction(
  _prevState: PlayerActionState,
  formData: FormData
): Promise<PlayerActionState> {
  const { admin } = await requireAdmin();
  const playerId = String(formData.get("playerId") ?? "");
  if (!playerId) return { ...EMPTY_STATE, error: "Missing player id." };

  const supabase = await createClient();
  const { data: player } = await supabase
    .from("players")
    .select("auth_user_id, player_code, display_name")
    .eq("id", playerId)
    .single();

  if (!player) return { ...EMPTY_STATE, error: "Player not found." };

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch {
    return { ...EMPTY_STATE, error: "Server is missing SUPABASE_SERVICE_ROLE_KEY." };
  }

  const { error } = await adminClient.from("players").delete().eq("id", playerId);
  if (error) {
    return {
      ...EMPTY_STATE,
      error: "Could not delete player — they may already be placed in match brackets.",
    };
  }

  if (player.auth_user_id) {
    await adminClient.auth.admin.deleteUser(player.auth_user_id);
  }

  await adminClient.from("audit_logs").insert({
    admin_id: admin.id,
    action: "delete_player",
    entity_type: "player",
    entity_id: playerId,
    old_value: { player_code: player.player_code, display_name: player.display_name },
  });

  revalidatePath("/admin/players");
  return { error: null, success: true };
}

"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";
import { playerCodeToSyntheticEmail } from "@/lib/auth/player-email";

export type ReviewActionState = {
  error: string | null;
  success: boolean;
  generatedCredentials: { playerCode: string; password: string } | null;
};

const EMPTY_STATE: ReviewActionState = {
  error: null,
  success: false,
  generatedCredentials: null,
};

function generatePassword(): string {
  // 8 chars, unambiguous alphabet (no 0/O/1/I/l), matches the spec's example format
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

async function generateUniquePlayerCode(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const num = 1000 + Math.floor(Math.random() * 9000);
    const code = `HAV-${num}`;
    const { data } = await supabase
      .from("players")
      .select("id")
      .eq("player_code", code)
      .maybeSingle();
    if (!data) return code;
  }
  // Fallback: timestamp-based, astronomically unlikely to collide
  return `HAV-${Date.now().toString().slice(-6)}`;
}

/**
 * Approves a registration: generates a Player ID + temp password, creates
 * the Supabase Auth user (service-role, server-only), and creates the
 * `players` row linking everything together. All-or-nothing — if the auth
 * user creation fails, nothing is written to `players` or `registrations`.
 */
export async function approveRegistrationAction(
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const { admin } = await requireAdmin();
  const registrationId = String(formData.get("registrationId") ?? "");
  if (!registrationId) {
    return { ...EMPTY_STATE, error: "Missing registration id." };
  }

  const supabase = await createClient();

  const { data: registration } = await supabase
    .from("registrations")
    .select("*")
    .eq("id", registrationId)
    .single();

  if (!registration) {
    return { ...EMPTY_STATE, error: "Registration not found." };
  }
  if (registration.status !== "pending") {
    return { ...EMPTY_STATE, error: "This registration has already been reviewed." };
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch {
    return {
      ...EMPTY_STATE,
      error:
        "Server is missing SUPABASE_SERVICE_ROLE_KEY. Add it in Vercel's environment variables to enable approvals.",
    };
  }

  const playerCode = await generateUniquePlayerCode(supabase);
  const password = generatePassword();
  const syntheticEmail = playerCodeToSyntheticEmail(playerCode);

  const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email: syntheticEmail,
    password,
    email_confirm: true,
    user_metadata: { player_code: playerCode, role: "player" },
  });

  if (authError || !authUser.user) {
    return { ...EMPTY_STATE, error: `Could not create player login: ${authError?.message ?? "unknown error"}` };
  }

  const { data: playerRow, error: playerError } = await adminClient
    .from("players")
    .insert({
      tournament_id: registration.tournament_id,
      registration_id: registration.id,
      auth_user_id: authUser.user.id,
      player_code: playerCode,
      display_name: registration.full_name,
      efootball_id: registration.efootball_id,
    })
    .select("id")
    .single();

  if (playerError || !playerRow) {
    // Roll back the auth user so we don't leave an orphaned login.
    await adminClient.auth.admin.deleteUser(authUser.user.id);
    return { ...EMPTY_STATE, error: "Could not create player record. No changes were made." };
  }

  await adminClient.from("player_statistics").insert({ player_id: playerRow.id });

  await adminClient
    .from("registrations")
    .update({ status: "approved", reviewed_by: admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", registrationId);

  await adminClient.from("audit_logs").insert({
    admin_id: admin.id,
    action: "approve_registration",
    entity_type: "registration",
    entity_id: registrationId,
    new_value: { player_code: playerCode, efootball_id: registration.efootball_id },
  });

  revalidatePath("/admin/registrations");
  revalidatePath("/admin");

  return {
    error: null,
    success: true,
    generatedCredentials: { playerCode, password },
  };
}

export async function rejectRegistrationAction(
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const { admin } = await requireAdmin();
  const registrationId = String(formData.get("registrationId") ?? "");
  if (!registrationId) {
    return { ...EMPTY_STATE, error: "Missing registration id." };
  }

  const supabase = await createClient();

  const { data: registration } = await supabase
    .from("registrations")
    .select("id, status")
    .eq("id", registrationId)
    .single();

  if (!registration) {
    return { ...EMPTY_STATE, error: "Registration not found." };
  }
  if (registration.status !== "pending") {
    return { ...EMPTY_STATE, error: "This registration has already been reviewed." };
  }

  const { error } = await supabase
    .from("registrations")
    .update({ status: "rejected", reviewed_by: admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", registrationId);

  if (error) {
    return { ...EMPTY_STATE, error: "Could not reject registration." };
  }

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "reject_registration",
    entity_type: "registration",
    entity_id: registrationId,
  });

  revalidatePath("/admin/registrations");
  revalidatePath("/admin");

  return { ...EMPTY_STATE, success: true };
}

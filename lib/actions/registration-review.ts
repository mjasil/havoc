"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";

export type ReviewActionState = {
  error: string | null;
  success: boolean;
  approvedPlayerCode: string | null;
};

const EMPTY_STATE: ReviewActionState = {
  error: null,
  success: false,
  approvedPlayerCode: null,
};

/**
 * Approves a registration. The player's login (auth user) and Player ID
 * were already created at registration time (see actions/registration.ts)
 * — this just creates the `players` row linking everything and flips the
 * registration to approved. No new credentials are generated here.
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
  if (!registration.auth_user_id || !registration.player_code) {
    return {
      ...EMPTY_STATE,
      error: "This registration has no linked login (created before self-serve passwords). Reject and ask them to re-register.",
    };
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch {
    return {
      ...EMPTY_STATE,
      error: "Server is missing SUPABASE_SERVICE_ROLE_KEY. Add it in Vercel's environment variables.",
    };
  }

  const { data: playerRow, error: playerError } = await adminClient
    .from("players")
    .insert({
      tournament_id: registration.tournament_id,
      registration_id: registration.id,
      auth_user_id: registration.auth_user_id,
      player_code: registration.player_code,
      display_name: registration.full_name,
      efootball_id: registration.efootball_id,
      must_change_password: false,
    })
    .select("id")
    .single();

  if (playerError || !playerRow) {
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
    new_value: { player_code: registration.player_code, efootball_id: registration.efootball_id },
  });

  revalidatePath("/admin/registrations");
  revalidatePath("/admin");
  revalidatePath("/admin/players");

  return { error: null, success: true, approvedPlayerCode: registration.player_code };
}

export type RejectActionState = { error: string | null; success: boolean };
const EMPTY_REJECT_STATE: RejectActionState = { error: null, success: false };

/**
 * Rejects a registration. Since a Supabase Auth login was already created
 * at submission time, we clean that up too — a rejected applicant
 * shouldn't retain a working login.
 */
export async function rejectRegistrationAction(
  _prevState: RejectActionState,
  formData: FormData
): Promise<RejectActionState> {
  const { admin } = await requireAdmin();
  const registrationId = String(formData.get("registrationId") ?? "");
  if (!registrationId) {
    return { ...EMPTY_REJECT_STATE, error: "Missing registration id." };
  }

  const supabase = await createClient();

  const { data: registration } = await supabase
    .from("registrations")
    .select("id, status, auth_user_id")
    .eq("id", registrationId)
    .single();

  if (!registration) {
    return { ...EMPTY_REJECT_STATE, error: "Registration not found." };
  }
  if (registration.status !== "pending") {
    return { ...EMPTY_REJECT_STATE, error: "This registration has already been reviewed." };
  }

  const { error } = await supabase
    .from("registrations")
    .update({ status: "rejected", reviewed_by: admin.id, reviewed_at: new Date().toISOString() })
    .eq("id", registrationId);

  if (error) {
    return { ...EMPTY_REJECT_STATE, error: "Could not reject registration." };
  }

  if (registration.auth_user_id) {
    try {
      const adminClient = createAdminClient();
      await adminClient.auth.admin.deleteUser(registration.auth_user_id);
    } catch {
      // Non-fatal — the registration is still marked rejected even if
      // cleanup of the orphaned login fails; it just can't be used since
      // there's no players row and requirePlayer() will reject it.
    }
  }

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "reject_registration",
    entity_type: "registration",
    entity_id: registrationId,
  });

  revalidatePath("/admin/registrations");
  revalidatePath("/admin");

  return { error: null, success: true };
}

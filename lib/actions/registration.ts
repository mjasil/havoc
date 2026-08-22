"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { playerCodeToSyntheticEmail } from "@/lib/auth/player-email";

export type RegistrationActionState = {
  error: string | null;
  success: boolean;
  existingStatus: "pending" | "approved" | "rejected" | "suspended" | null;
  playerCode: string | null;
};

const EMPTY_STATE: RegistrationActionState = {
  error: null,
  success: false,
  existingStatus: null,
  playerCode: null,
};

function generatePlayerCodeCandidate(): string {
  const num = 1000 + Math.floor(Math.random() * 9000);
  return `HAV-${num}`;
}

async function generateUniquePlayerCode(
  adminClient: ReturnType<typeof createAdminClient>
): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = generatePlayerCodeCandidate();
    const [{ data: inPlayers }, { data: inRegistrations }] = await Promise.all([
      adminClient.from("players").select("id").eq("player_code", code).maybeSingle(),
      adminClient.from("registrations").select("id").eq("player_code", code).maybeSingle(),
    ]);
    if (!inPlayers && !inRegistrations) return code;
  }
  return `HAV-${Date.now().toString().slice(-6)}`;
}

/**
 * Public registration submission. Players now choose their own password
 * here — we create their Supabase Auth login immediately (service-role,
 * server-only) and reserve a Player ID, but they remain `pending` and
 * can't do anything with that login until an admin approves them and
 * creates the matching `players` row (see registration-review.ts).
 */
export async function submitRegistrationAction(
  _prevState: RegistrationActionState,
  formData: FormData
): Promise<RegistrationActionState> {
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return { ...EMPTY_STATE, error: "No tournament is currently available." };
  }
  if (tournament.status !== "reg_open") {
    return { ...EMPTY_STATE, error: "Registration is not currently open." };
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const efootballId = String(formData.get("efootballId") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const contactPref = String(formData.get("contactPref") ?? "").trim();
  const additionalInfo = String(formData.get("additionalInfo") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !efootballId) {
    return { ...EMPTY_STATE, error: "Full name and eFootball ID are required." };
  }
  if (!phone && !email) {
    return { ...EMPTY_STATE, error: "Provide at least a phone number or an email." };
  }
  if (password.length < 8) {
    return { ...EMPTY_STATE, error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();

  const { count: approvedCount } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("tournament_id", tournament.id);

  if ((approvedCount ?? 0) >= tournament.max_players) {
    return {
      ...EMPTY_STATE,
      error: "HAVOC is at full capacity. Registration is currently closed for new entries.",
    };
  }

  // Check for an existing registration with this eFootball ID first, so we
  // can route a returning applicant to their status instead of erroring.
  const { data: existing } = await supabase
    .from("registrations")
    .select("status")
    .eq("tournament_id", tournament.id)
    .eq("efootball_id", efootballId)
    .maybeSingle();

  if (existing) {
    return { ...EMPTY_STATE, existingStatus: existing.status };
  }

  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch {
    return {
      ...EMPTY_STATE,
      error: "Registration is temporarily unavailable. Please try again shortly.",
    };
  }

  const playerCode = await generateUniquePlayerCode(adminClient);
  const syntheticEmail = playerCodeToSyntheticEmail(playerCode);

  const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email: syntheticEmail,
    password,
    email_confirm: true,
    user_metadata: { player_code: playerCode, role: "player", pending: true },
  });

  if (authError || !authUser.user) {
    return { ...EMPTY_STATE, error: "Could not create your login. Please try again." };
  }

  const { error: insertError } = await adminClient.from("registrations").insert({
    tournament_id: tournament.id,
    full_name: fullName,
    efootball_id: efootballId,
    phone: phone || null,
    email: email || null,
    contact_pref: contactPref || null,
    additional_info: additionalInfo || null,
    player_code: playerCode,
    auth_user_id: authUser.user.id,
  });

  if (insertError) {
    // Roll back the orphaned auth user.
    await adminClient.auth.admin.deleteUser(authUser.user.id);
    if (insertError.code === "23505") {
      return { ...EMPTY_STATE, error: "That eFootball ID was just registered. Try checking your status instead." };
    }
    return { ...EMPTY_STATE, error: "Something went wrong submitting your registration." };
  }

  return { error: null, success: true, existingStatus: null, playerCode };
}

export type StatusLookupState = {
  error: string | null;
  result: {
    status: "pending" | "approved" | "rejected" | "suspended";
    fullName: string;
    playerCode: string | null;
  } | null;
};

/**
 * Public "check my registration status" lookup by eFootball ID + the
 * phone or email they registered with.
 */
export async function checkRegistrationStatusAction(
  _prevState: StatusLookupState,
  formData: FormData
): Promise<StatusLookupState> {
  const tournament = await getCurrentTournament();
  if (!tournament) {
    return { error: "No tournament is currently available.", result: null };
  }

  const efootballId = String(formData.get("efootballId") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();

  if (!efootballId || !contact) {
    return { error: "Enter your eFootball ID and the phone or email you registered with.", result: null };
  }

  const supabase = await createClient();
  const { data: registration } = await supabase
    .from("registrations")
    .select("status, full_name, phone, email, player_code")
    .eq("tournament_id", tournament.id)
    .eq("efootball_id", efootballId)
    .maybeSingle();

  if (!registration || (registration.phone !== contact && registration.email !== contact)) {
    return { error: "No matching registration found. Check your details and try again.", result: null };
  }

  return {
    error: null,
    result: {
      status: registration.status,
      fullName: registration.full_name,
      playerCode: registration.status === "approved" ? registration.player_code : null,
    },
  };
}

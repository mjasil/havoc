"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentTournament } from "@/lib/queries/tournament";

export type RegistrationActionState = {
  error: string | null;
  success: boolean;
  existingStatus: "pending" | "approved" | "rejected" | "suspended" | null;
};

const EMPTY_STATE: RegistrationActionState = { error: null, success: false, existingStatus: null };

/**
 * Public registration submission. Anyone can call this (RLS allows public
 * insert into `registrations`), but every business rule is enforced here
 * server-side before the insert — capacity, registration window, and
 * duplicate eFootball ID — since the RLS policy alone only gates *who* can
 * write, not *what* is a valid registration.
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

  if (!fullName || !efootballId) {
    return { ...EMPTY_STATE, error: "Full name and eFootball ID are required." };
  }
  if (!phone && !email) {
    return { ...EMPTY_STATE, error: "Provide at least a phone number or an email." };
  }

  const supabase = await createClient();

  // Capacity check: only approved players count against the cap.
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

  const { error } = await supabase.from("registrations").insert({
    tournament_id: tournament.id,
    full_name: fullName,
    efootball_id: efootballId,
    phone: phone || null,
    email: email || null,
    contact_pref: contactPref || null,
    additional_info: additionalInfo || null,
  });

  if (error) {
    if (error.code === "23505") {
      // Already registered — look up their status so we can route them
      // to "still pending" / "approved, log in" / "rejected" instead of
      // just saying "duplicate" and leaving them stuck.
      const { data: existing } = await supabase
        .from("registrations")
        .select("status")
        .eq("tournament_id", tournament.id)
        .eq("efootball_id", efootballId)
        .maybeSingle();

      return {
        error: null,
        success: false,
        existingStatus: existing?.status ?? null,
      };
    }
    return { ...EMPTY_STATE, error: "Something went wrong submitting your registration." };
  }

  return { error: null, success: true, existingStatus: null };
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
 * phone or email they registered with. This is intentionally not a full
 * login — it's a low-friction way for someone to see where their
 * application stands before they have Player ID credentials.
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
    .select("status, full_name, phone, email")
    .eq("tournament_id", tournament.id)
    .eq("efootball_id", efootballId)
    .maybeSingle();

  if (
    !registration ||
    (registration.phone !== contact && registration.email !== contact)
  ) {
    return { error: "No matching registration found. Check your details and try again.", result: null };
  }

  let playerCode: string | null = null;
  if (registration.status === "approved") {
    const { data: player } = await supabase
      .from("players")
      .select("player_code")
      .eq("tournament_id", tournament.id)
      .eq("efootball_id", efootballId)
      .maybeSingle();
    playerCode = player?.player_code ?? null;
  }

  return {
    error: null,
    result: {
      status: registration.status,
      fullName: registration.full_name,
      playerCode,
    },
  };
}

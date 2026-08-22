"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentTournament } from "@/lib/queries/tournament";

export type RegistrationActionState = {
  error: string | null;
  success: boolean;
};

const EMPTY_STATE: RegistrationActionState = { error: null, success: false };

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
      return {
        ...EMPTY_STATE,
        error: "That eFootball ID is already registered for this tournament.",
      };
    }
    return { ...EMPTY_STATE, error: "Something went wrong submitting your registration." };
  }

  return { error: null, success: true };
}

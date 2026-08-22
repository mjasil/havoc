"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { Enums } from "@/lib/supabase/types";

export type TournamentActionState = {
  error: string | null;
  warning: string | null;
  success: boolean;
};

const EMPTY_STATE: TournamentActionState = {
  error: null,
  warning: null,
  success: false,
};

/**
 * Creates the tournament row the very first time an admin sets things up.
 * There's deliberately no UI path to create a second one today (see
 * getCurrentTournament) — this just seeds HAVOC Season 1.
 */
export async function createTournamentAction(
  _prevState: TournamentActionState,
  formData: FormData
): Promise<TournamentActionState> {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "HAVOC").trim();
  const slug = String(formData.get("slug") ?? "havoc-s1").trim();
  const maxPlayers = Number(formData.get("maxPlayers") ?? 32);

  if (!name || !slug) {
    return { ...EMPTY_STATE, error: "Name and slug are required." };
  }
  if (!Number.isInteger(maxPlayers) || maxPlayers < 2) {
    return { ...EMPTY_STATE, error: "Max players must be an integer of at least 2." };
  }

  const { error } = await supabase.from("tournaments").insert({
    name,
    slug,
    max_players: maxPlayers,
    status: "draft",
  });

  if (error) {
    return {
      ...EMPTY_STATE,
      error: error.code === "23505" ? "That slug is already in use." : "Could not create the tournament.",
    };
  }

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "create_tournament",
    entity_type: "tournament",
    new_value: { name, slug, max_players: maxPlayers },
  });

  revalidatePath("/admin");
  revalidatePath("/");
  return { ...EMPTY_STATE, success: true };
}

/**
 * Updates core tournament settings. Capacity reduction below the current
 * registration count is allowed but never deletes anyone — it just blocks
 * new registrations until capacity is raised again (enforced by the public
 * registration action, not here).
 */
export async function updateTournamentSettingsAction(
  _prevState: TournamentActionState,
  formData: FormData
): Promise<TournamentActionState> {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const tournamentId = String(formData.get("tournamentId") ?? "");
  if (!tournamentId) {
    return { ...EMPTY_STATE, error: "Missing tournament id." };
  }

  const { data: current } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", tournamentId)
    .single();

  if (!current) {
    return { ...EMPTY_STATE, error: "Tournament not found." };
  }

  const name = String(formData.get("name") ?? current.name).trim();
  const subtitle = String(formData.get("subtitle") ?? current.subtitle).trim();
  const organizerName = String(formData.get("organizerName") ?? current.organizer_name).trim();
  const organizerShort = String(formData.get("organizerShort") ?? current.organizer_short).trim();
  const maxPlayers = Number(formData.get("maxPlayers") ?? current.max_players);
  const status = String(formData.get("status") ?? current.status) as Enums<"tournament_status">;
  const regStart = String(formData.get("regStart") ?? "") || null;
  const regEnd = String(formData.get("regEnd") ?? "") || null;
  const tournamentStart = String(formData.get("tournamentStart") ?? "") || null;

  if (!Number.isInteger(maxPlayers) || maxPlayers < 2) {
    return { ...EMPTY_STATE, error: "Max players must be an integer of at least 2." };
  }

  const validStatuses: Enums<"tournament_status">[] = [
    "draft",
    "reg_open",
    "reg_closed",
    "live",
    "paused",
    "completed",
  ];
  if (!validStatuses.includes(status)) {
    return { ...EMPTY_STATE, error: "Invalid tournament status." };
  }

  const { count: approvedCount } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("tournament_id", tournamentId);

  let warning: string | null = null;
  if (maxPlayers < current.max_players && approvedCount && maxPlayers < approvedCount) {
    warning =
      "Current registrations exceed the new capacity. Existing players will remain registered, but new registrations will be disabled until capacity is increased.";
  }

  const { error } = await supabase
    .from("tournaments")
    .update({
      name,
      subtitle,
      organizer_name: organizerName,
      organizer_short: organizerShort,
      max_players: maxPlayers,
      status,
      reg_start: regStart,
      reg_end: regEnd,
      tournament_start: tournamentStart,
      updated_at: new Date().toISOString(),
    })
    .eq("id", tournamentId);

  if (error) {
    return { ...EMPTY_STATE, error: "Could not update tournament settings." };
  }

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "update_tournament_settings",
    entity_type: "tournament",
    entity_id: tournamentId,
    old_value: {
      name: current.name,
      max_players: current.max_players,
      status: current.status,
    },
    new_value: { name, max_players: maxPlayers, status },
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/tournament");

  return { ...EMPTY_STATE, success: true, warning };
}

/**
 * One-click pause/resume, separate from the full settings form — pausing
 * is often an in-the-moment decision (a dispute mid-match, a break),
 * so it shouldn't require opening the settings panel. Only toggles
 * between "live" and "paused"; does nothing if the tournament is in any
 * other status (draft/reg_open/reg_closed/completed aren't pausable).
 */
export async function togglePauseAction(
  _prevState: TournamentActionState,
  formData: FormData
): Promise<TournamentActionState> {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const tournamentId = String(formData.get("tournamentId") ?? "");
  if (!tournamentId) {
    return { ...EMPTY_STATE, error: "Missing tournament id." };
  }

  const { data: current } = await supabase
    .from("tournaments")
    .select("status")
    .eq("id", tournamentId)
    .single();

  if (!current) {
    return { ...EMPTY_STATE, error: "Tournament not found." };
  }

  if (current.status !== "live" && current.status !== "paused") {
    return {
      ...EMPTY_STATE,
      error: "Only a live tournament can be paused or resumed.",
    };
  }

  const nextStatus = current.status === "live" ? "paused" : "live";

  const { error } = await supabase
    .from("tournaments")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", tournamentId);

  if (error) {
    return { ...EMPTY_STATE, error: "Could not update tournament status." };
  }

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: nextStatus === "paused" ? "pause_tournament" : "resume_tournament",
    entity_type: "tournament",
    entity_id: tournamentId,
    old_value: { status: current.status },
    new_value: { status: nextStatus },
  });

  revalidatePath("/admin");
  revalidatePath("/");

  return { ...EMPTY_STATE, success: true };
}

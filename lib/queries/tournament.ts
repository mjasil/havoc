import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";

/**
 * Returns the tournament the public site and admin dashboard should show.
 * Today there's only ever one HAVOC tournament in play at a time, so this
 * just takes the most recently created row. When multiple concurrent
 * tournaments become a real need (see FUTURE-READY ARCHITECTURE in the
 * spec), swap this for a slug-based lookup — the schema already supports
 * it (each tournament has its own slug, players, matches, etc).
 */
export async function getCurrentTournament(): Promise<Tables<"tournaments"> | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

export async function getTournamentStats(tournamentId: string) {
  const supabase = await createClient();

  const [
    { count: totalRegistrations },
    { count: pendingRegistrations },
    { count: approvedPlayers },
    { count: activePlayers },
    { count: matchesCompleted },
    { count: matchesUpcoming },
  ] = await Promise.all([
    supabase
      .from("registrations")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId),
    supabase
      .from("registrations")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId)
      .eq("status", "pending"),
    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId),
    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId)
      .eq("status", "active"),
    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId)
      .eq("status", "completed"),
    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", tournamentId)
      .eq("status", "upcoming"),
  ]);

  return {
    totalRegistrations: totalRegistrations ?? 0,
    pendingRegistrations: pendingRegistrations ?? 0,
    approvedPlayers: approvedPlayers ?? 0,
    activePlayers: activePlayers ?? 0,
    matchesCompleted: matchesCompleted ?? 0,
    matchesUpcoming: matchesUpcoming ?? 0,
  };
}

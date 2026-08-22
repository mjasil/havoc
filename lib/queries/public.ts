import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function getBracketMatches(tournamentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("matches")
    .select(
      "*, player1:player1_id(display_name, player_code), player2:player2_id(display_name, player_code)"
    )
    .eq("tournament_id", tournamentId)
    .order("round_number", { ascending: true })
    .order("bracket_slot", { ascending: true });
  return data ?? [];
}

export async function getLeaderboardData(tournamentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("players")
    .select("*, player_statistics(*)")
    .eq("tournament_id", tournamentId)
    .order("current_round", { ascending: false });
  return data ?? [];
}

export async function getPublicAnnouncements(tournamentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("tournament_id", tournamentId)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(5);
  return data ?? [];
}

export async function getPlayerAnnouncements(tournamentId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("tournament_id", tournamentId)
    .order("created_at", { ascending: false })
    .limit(10);
  return data ?? [];
}

import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Everything the player dashboard needs: their stats, their current/next
 * match (if any), and a short match history. One round-trip-ish helper so
 * the page component stays simple.
 */
export async function getPlayerDashboardData(playerId: string) {
  const supabase = await createClient();

  const [{ data: stats }, { data: currentMatch }, { data: history }] = await Promise.all([
    supabase.from("player_statistics").select("*").eq("player_id", playerId).maybeSingle(),
    supabase
      .from("matches")
      .select("*, player1:player1_id(id, display_name, player_code), player2:player2_id(id, display_name, player_code)")
      .or(`player1_id.eq.${playerId},player2_id.eq.${playerId}`)
      .in("status", ["upcoming", "live"])
      .order("round_number", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("matches")
      .select("*, player1:player1_id(id, display_name, player_code), player2:player2_id(id, display_name, player_code)")
      .or(`player1_id.eq.${playerId},player2_id.eq.${playerId}`)
      .eq("status", "completed")
      .order("updated_at", { ascending: false })
      .limit(10),
  ]);

  return {
    stats: stats ?? { matches_played: 0, wins: 0, losses: 0, goals_for: 0, goals_against: 0 },
    currentMatch,
    history: history ?? [],
  };
}

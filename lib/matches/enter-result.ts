import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type EnterResultOptions = {
  matchId: string;
  score1: number;
  score2: number;
  resolution: "regular" | "extra_time" | "penalties";
  /** Required only when scores are tied — the winner must be picked explicitly for extra_time/penalties. */
  winnerId?: string;
};

export type EnterResultResult =
  | { ok: true; winnerId: string; tournamentCompleted: boolean }
  | { ok: false; error: string };

/**
 * Enters a match result and advances the winner. Every winner reaches the
 * next round through writing next_match_id/next_match_slot exactly once —
 * that's what prevents duplicate advancement (spec section 17). BYE
 * advancement in lib/bracket/generate.ts follows the same field-writing
 * pattern for consistency, though it doesn't go through this function
 * since there's no "result" to validate for a bye.
 */
export async function enterMatchResult({
  matchId,
  score1,
  score2,
  resolution,
  winnerId,
}: EnterResultOptions): Promise<EnterResultResult> {
  const admin = createAdminClient();

  const { data: match } = await admin.from("matches").select("*").eq("id", matchId).single();
  if (!match) return { ok: false, error: "Match not found." };
  if (match.status === "completed") {
    return { ok: false, error: "This match has already been completed." };
  }
  if (!match.player1_id || !match.player2_id) {
    return { ok: false, error: "Both players must be set before entering a result." };
  }
  if (score1 < 0 || score2 < 0) {
    return { ok: false, error: "Scores cannot be negative." };
  }

  let winner: string;
  if (score1 === score2) {
    if (resolution === "regular") {
      return {
        ok: false,
        error: "Scores are tied — choose Extra Time or Penalties and select a winner.",
      };
    }
    if (!winnerId || (winnerId !== match.player1_id && winnerId !== match.player2_id)) {
      return { ok: false, error: "Select which player won the tiebreaker." };
    }
    winner = winnerId;
  } else {
    winner = score1 > score2 ? match.player1_id : match.player2_id;
  }

  const loser = winner === match.player1_id ? match.player2_id : match.player1_id;
  const winnerScore = winner === match.player1_id ? score1 : score2;
  const loserScore = winner === match.player1_id ? score2 : score1;

  const { error: updateError } = await admin
    .from("matches")
    .update({
      score1,
      score2,
      resolution,
      winner_id: winner,
      status: "completed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", matchId);

  if (updateError) return { ok: false, error: "Could not save the result." };

  await admin
    .from("players")
    .update({ status: "eliminated", eliminated_at: new Date().toISOString() })
    .eq("id", loser);

  await admin
    .from("players")
    .update({ current_round: match.round_number + 1 })
    .eq("id", winner);

  await incrementStats(admin, winner, { won: true, goalsFor: winnerScore, goalsAgainst: loserScore });
  await incrementStats(admin, loser, { won: false, goalsFor: loserScore, goalsAgainst: winnerScore });

  let tournamentCompleted = false;

  if (match.next_match_id) {
    if (match.next_match_slot === 1) {
      await admin.from("matches").update({ player1_id: winner }).eq("id", match.next_match_id);
    } else {
      await admin.from("matches").update({ player2_id: winner }).eq("id", match.next_match_id);
    }
  } else {
    await admin.from("players").update({ status: "champion" }).eq("id", winner);
    await admin
      .from("tournaments")
      .update({ status: "completed", champion_player_id: winner })
      .eq("id", match.tournament_id);
    tournamentCompleted = true;
  }

  return { ok: true, winnerId: winner, tournamentCompleted };
}

async function incrementStats(
  admin: ReturnType<typeof createAdminClient>,
  playerId: string,
  delta: { won: boolean; goalsFor: number; goalsAgainst: number }
) {
  const { data: current } = await admin
    .from("player_statistics")
    .select("*")
    .eq("player_id", playerId)
    .maybeSingle();

  const base = current ?? {
    player_id: playerId,
    matches_played: 0,
    wins: 0,
    losses: 0,
    goals_for: 0,
    goals_against: 0,
  };

  await admin.from("player_statistics").upsert({
    player_id: playerId,
    matches_played: base.matches_played + 1,
    wins: base.wins + (delta.won ? 1 : 0),
    losses: base.losses + (delta.won ? 0 : 1),
    goals_for: base.goals_for + delta.goalsFor,
    goals_against: base.goals_against + delta.goalsAgainst,
    updated_at: new Date().toISOString(),
  });
}

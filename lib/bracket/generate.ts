import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const ROUND_NAMES_BY_SIZE: Record<number, string> = {
  2: "FINAL",
  4: "SEMI_FINAL",
  8: "QUARTER_FINAL",
  16: "ROUND_OF_16",
  32: "ROUND_OF_32",
  64: "ROUND_OF_64",
  128: "ROUND_OF_128",
  256: "ROUND_OF_256",
};

function roundName(playersInRound: number): string {
  return ROUND_NAMES_BY_SIZE[playersInRound] ?? `ROUND_OF_${playersInRound}`;
}

function nextPowerOfTwo(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

/**
 * Standard single-elimination seed order for a bracket of the given size,
 * e.g. for size 8: [1, 8, 4, 5, 2, 7, 3, 6]. This is the classic seeding
 * algorithm that pairs 1 vs N, keeps 2 away from 1 until the final, etc.
 * Applied to a padded slot list, this spreads BYEs evenly rather than
 * clustering them in one corner (spec section 16).
 */
function seedOrder(size: number): number[] {
  let seeds = [1, 2];
  while (seeds.length < size) {
    const s = seeds.length * 2;
    const newSeeds: number[] = [];
    for (const seed of seeds) {
      newSeeds.push(seed, s + 1 - seed);
    }
    seeds = newSeeds;
  }
  return seeds;
}

export type GenerateBracketOptions = {
  tournamentId: string;
  /** "random" shuffles players before seeding; "manual" uses their existing `seed` column (1-indexed), falling back to registration order for unseeded players. */
  mode: "random" | "manual";
};

export type GenerateBracketResult =
  | { ok: true; playerCount: number; bracketSize: number; byeCount: number }
  | { ok: false; error: string };

/**
 * Generates the full knockout bracket: a `brackets` row per round, and
 * `matches` rows for every round with `next_match_id`/`next_match_slot`
 * pre-wired so match completion can advance a winner with a single,
 * deterministic update — no searching for "the next match" and no risk
 * of double-advancing a winner (spec section 17).
 *
 * Round 1 BYE matches are created already `completed`, with the present
 * player as `winner_id` — they still need to be threaded through to
 * round 2 exactly like a normal result would be.
 */
export async function generateBracket({
  tournamentId,
  mode,
}: GenerateBracketOptions): Promise<GenerateBracketResult> {
  const admin = createAdminClient();

  const { data: tournament } = await admin
    .from("tournaments")
    .select("id, bracket_generated, status")
    .eq("id", tournamentId)
    .single();

  if (!tournament) return { ok: false, error: "Tournament not found." };
  if (tournament.bracket_generated) {
    return { ok: false, error: "Bracket has already been generated for this tournament." };
  }

  const { data: players } = await admin
    .from("players")
    .select("id, seed, created_at")
    .eq("tournament_id", tournamentId)
    .eq("status", "active");

  if (!players || players.length < 2) {
    return { ok: false, error: "Need at least 2 active players to generate a bracket." };
  }

  const playerCount = players.length;
  const bracketSize = nextPowerOfTwo(playerCount);
  const byeCount = bracketSize - playerCount;

  // Order players: manual seed (if set) then registration order; random
  // mode shuffles first, THEN assigns them into that same ordering so the
  // standard seed-spread algorithm still spaces byes out evenly.
  let ordered = [...players];
  if (mode === "random") {
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
  } else {
    ordered.sort((a, b) => {
      if (a.seed != null && b.seed != null) return a.seed - b.seed;
      if (a.seed != null) return -1;
      if (b.seed != null) return 1;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });
  }

  // Build the seed-position -> player map. Seeds beyond playerCount are BYEs.
  const seeds = seedOrder(bracketSize);
  const slotPlayer: (string | null)[] = new Array(bracketSize).fill(null);
  seeds.forEach((seedNum, slotIndex) => {
    slotPlayer[slotIndex] = seedNum <= playerCount ? ordered[seedNum - 1].id : null;
  });

  // Persist chosen seed numbers back onto players for future reference.
  await Promise.all(
    ordered.map((p, i) =>
      admin.from("players").update({ seed: i + 1 }).eq("id", p.id)
    )
  );

  const totalRounds = Math.log2(bracketSize);

  // Create bracket (round) rows.
  const bracketRows = Array.from({ length: totalRounds }, (_, i) => {
    const roundNumber = i + 1;
    const playersInRound = bracketSize / 2 ** i;
    return {
      tournament_id: tournamentId,
      round_number: roundNumber,
      round_name: roundName(playersInRound),
    };
  });

  const { data: brackets, error: bracketError } = await admin
    .from("brackets")
    .insert(bracketRows)
    .select("id, round_number");

  if (bracketError || !brackets) {
    return { ok: false, error: "Could not create bracket rounds." };
  }

  const bracketIdByRound = new Map(brackets.map((b) => [b.round_number, b.id]));

  // Create every match slot for every round, empty except round 1.
  // matchIdByRoundSlot lets us wire next_match_id after insertion, since
  // we need the generated UUIDs of round N+1 matches before we can point
  // round N matches at them.
  const matchIdByRoundSlot = new Map<string, string>();

  for (let round = totalRounds; round >= 1; round--) {
    const matchesInRound = bracketSize / 2 ** round;
    const bracketId = bracketIdByRound.get(round)!;

    const rows = Array.from({ length: matchesInRound }, (_, slotIndex) => {
      const isRound1 = round === 1;
      const p1 = isRound1 ? slotPlayer[slotIndex * 2] : null;
      const p2 = isRound1 ? slotPlayer[slotIndex * 2 + 1] : null;
      const isBye = Boolean(isRound1 && ((p1 && !p2) || (!p1 && p2)));
      const bothMissing = Boolean(isRound1 && !p1 && !p2);

      return {
        tournament_id: tournamentId,
        bracket_id: bracketId,
        round_number: round,
        bracket_slot: slotIndex,
        player1_id: p1,
        player2_id: p2,
        is_bye: isBye,
        status: (isBye || bothMissing ? "completed" : "upcoming") as
          | "completed"
          | "upcoming",
        winner_id: isBye ? (p1 ?? p2) : null,
      };
    });

    const { data: inserted, error: insertError } = await admin
      .from("matches")
      .insert(rows)
      .select("id, bracket_slot");

    if (insertError || !inserted) {
      return { ok: false, error: `Could not create matches for round ${round}.` };
    }

    inserted.forEach((m) => {
      matchIdByRoundSlot.set(`${round}:${m.bracket_slot}`, m.id);
    });

    // Wire this round's matches to their round+1 destination now that
    // round+1's match IDs are known (we're iterating rounds descending).
    if (round < totalRounds) {
      for (const m of inserted) {
        const nextSlot = Math.floor(m.bracket_slot / 2);
        const nextMatchId = matchIdByRoundSlot.get(`${round + 1}:${nextSlot}`);
        const nextMatchSlot = (m.bracket_slot % 2) + 1;
        if (nextMatchId) {
          await admin
            .from("matches")
            .update({ next_match_id: nextMatchId, next_match_slot: nextMatchSlot })
            .eq("id", m.id);
        }
      }
    }
  }

  // Auto-advance round-1 BYEs into round 2 immediately, using the same
  // path real results use, so there's exactly one advancement code path.
  const byeMatches = Array.from(matchIdByRoundSlot.entries())
    .filter(([key]) => key.startsWith("1:"))
    .map(([, id]) => id);

  for (const matchId of byeMatches) {
    const { data: match } = await admin
      .from("matches")
      .select("winner_id, next_match_id, next_match_slot, is_bye")
      .eq("id", matchId)
      .single();

    if (match?.is_bye && match.winner_id && match.next_match_id) {
      if (match.next_match_slot === 1) {
        await admin
          .from("matches")
          .update({ player1_id: match.winner_id })
          .eq("id", match.next_match_id);
      } else {
        await admin
          .from("matches")
          .update({ player2_id: match.winner_id })
          .eq("id", match.next_match_id);
      }
    }
  }

  await admin
    .from("tournaments")
    .update({ bracket_generated: true, status: "live" })
    .eq("id", tournamentId);

  return { ok: true, playerCount, bracketSize, byeCount };
}

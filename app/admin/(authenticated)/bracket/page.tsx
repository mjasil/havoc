import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import { GenerateBracketPanel } from "./generate-bracket-panel";

export const metadata = { title: "Bracket | HAVOC Admin" };

export default async function AdminBracketPage() {
  await requireAdmin();
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const supabase = await createClient();
  const { count: activePlayers } = await supabase
    .from("players")
    .select("*", { count: "exact", head: true })
    .eq("tournament_id", tournament.id)
    .eq("status", "active");

  if (!tournament.bracket_generated) {
    return (
      <main className="px-6 py-8 max-w-lg">
        <h1 className="text-2xl font-black tracking-tight mb-1">Bracket</h1>
        <p className="text-sm text-[var(--havoc-text-dim)] mb-8">
          Generate the knockout bracket once registration is finalized.
        </p>
        <GenerateBracketPanel
          tournamentId={tournament.id}
          activePlayers={activePlayers ?? 0}
        />
      </main>
    );
  }

  const { data: matches } = await supabase
    .from("matches")
    .select(
      "*, player1:player1_id(display_name, player_code), player2:player2_id(display_name, player_code)"
    )
    .eq("tournament_id", tournament.id)
    .order("round_number", { ascending: true })
    .order("bracket_slot", { ascending: true });

  const rounds = Array.from(new Set((matches ?? []).map((m) => m.round_number))).sort(
    (a, b) => a - b
  );

  return (
    <main className="px-6 py-8">
      <h1 className="text-2xl font-black tracking-tight mb-1">Bracket</h1>
      <p className="text-sm text-[var(--havoc-text-dim)] mb-8">
        Bracket generated. Enter results from the Matches page to advance winners.
      </p>

      <div className="flex gap-6 overflow-x-auto pb-6">
        {rounds.map((round) => (
          <div key={round} className="flex-shrink-0 w-60">
            <p className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] mb-3 text-center">
              Round {round}
            </p>
            <div className="space-y-3">
              {(matches ?? [])
                .filter((m) => m.round_number === round)
                .map((m) => (
                  <div key={m.id} className="havoc-card p-3 text-sm">
                    <Slot
                      name={m.player1?.display_name}
                      won={m.winner_id === m.player1_id}
                      score={m.status === "completed" ? m.score1 : null}
                    />
                    <div className="h-px bg-[var(--havoc-border)] my-1" />
                    <Slot
                      name={m.player2?.display_name}
                      won={m.winner_id === m.player2_id}
                      score={m.status === "completed" ? m.score2 : null}
                    />
                    {m.is_bye && (
                      <p className="text-[10px] text-center text-[var(--havoc-text-dim)] uppercase tracking-widest mt-2">
                        Bye
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

function Slot({ name, won, score }: { name?: string; won: boolean; score: number | null }) {
  return (
    <div
      className={`flex items-center justify-between py-1 ${
        won ? "font-bold" : "text-[var(--havoc-text-dim)]"
      }`}
    >
      <span className="truncate">{name ?? "TBD"}</span>
      {score !== null && <span className="font-mono text-xs">{score}</span>}
    </div>
  );
}

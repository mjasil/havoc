import { getCurrentTournament } from "@/lib/queries/tournament";
import { getBracketMatches } from "@/lib/queries/public";
import { NotStartedNotice } from "@/components/not-started-notice";

export const metadata = { title: "Bracket | HAVOC" };

export default async function BracketPage() {
  const tournament = await getCurrentTournament();

  if (!tournament || tournament.status === "draft" || tournament.status === "reg_open") {
    return (
      <NotStartedNotice
        title="Bracket"
        message="The bracket hasn't been generated yet. It will appear here once registration closes and the draw is made."
      />
    );
  }

  const matches = await getBracketMatches(tournament.id);

  if (matches.length === 0) {
    return (
      <NotStartedNotice
        title="Bracket"
        message="The bracket is being finalized. Check back shortly."
      />
    );
  }

  const rounds = Array.from(new Set(matches.map((m) => m.round_number))).sort((a, b) => a - b);

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] px-4 py-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-black tracking-tight text-center mb-2 havoc-glow">
          Bracket
        </h1>
        <p className="text-center text-sm text-[var(--havoc-text-dim)] uppercase tracking-widest mb-12">
          {tournament.name}
        </p>

        <div className="flex gap-6 overflow-x-auto pb-6">
          {rounds.map((round) => (
            <div key={round} className="flex-shrink-0 w-64">
              <p className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] mb-4 text-center">
                Round {round}
              </p>
              <div className="space-y-4">
                {matches
                  .filter((m) => m.round_number === round)
                  .map((m) => (
                    <div key={m.id} className="havoc-card p-3">
                      <MatchSlot
                        name={m.player1?.display_name}
                        code={m.player1?.player_code}
                        score={m.status === "completed" ? m.score1 : null}
                        won={m.winner_id === m.player1_id}
                      />
                      <div className="h-px bg-[var(--havoc-border)] my-1" />
                      <MatchSlot
                        name={m.player2?.display_name}
                        code={m.player2?.player_code}
                        score={m.status === "completed" ? m.score2 : null}
                        won={m.winner_id === m.player2_id}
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
      </div>
    </main>
  );
}

function MatchSlot({
  name,
  code,
  score,
  won,
}: {
  name?: string;
  code?: string;
  score: number | null;
  won: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between text-sm py-1.5 px-1 ${
        won ? "font-bold" : "text-[var(--havoc-text-dim)]"
      }`}
    >
      <span className="truncate">{name ?? "TBD"}</span>
      {score !== null && <span className="font-mono">{score}</span>}
    </div>
  );
}

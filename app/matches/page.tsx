import { getCurrentTournament } from "@/lib/queries/tournament";
import { getBracketMatches } from "@/lib/queries/public";
import { NotStartedNotice } from "@/components/not-started-notice";

export const metadata = { title: "Matches | HAVOC" };

export default async function MatchesPage() {
  const tournament = await getCurrentTournament();

  if (!tournament || tournament.status === "draft" || tournament.status === "reg_open") {
    return (
      <NotStartedNotice
        title="Matches"
        message="The tournament hasn't started yet. Matches will appear here once the bracket is generated."
      />
    );
  }

  const matches = await getBracketMatches(tournament.id);

  if (matches.length === 0) {
    return (
      <NotStartedNotice title="Matches" message="No matches have been scheduled yet." />
    );
  }

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-black tracking-tight text-center mb-2 havoc-glow">
          Matches
        </h1>
        <p className="text-center text-sm text-[var(--havoc-text-dim)] uppercase tracking-widest mb-10">
          {tournament.name}
        </p>

        <div className="space-y-3">
          {matches.map((m) => (
            <div key={m.id} className="havoc-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)]">
                  Round {m.round_number}
                </span>
                <StatusTag status={m.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className={m.winner_id === m.player1_id ? "font-bold" : ""}>
                  {m.player1?.display_name ?? "TBD"}
                </span>
                <span className="font-mono text-sm">
                  {m.status === "completed" ? `${m.score1} — ${m.score2}` : "vs"}
                </span>
                <span className={m.winner_id === m.player2_id ? "font-bold" : ""}>
                  {m.player2?.display_name ?? "TBD"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function StatusTag({ status }: { status: string }) {
  const styles: Record<string, string> = {
    live: "text-[var(--havoc-accent)]",
    upcoming: "text-[var(--havoc-text-dim)]",
    completed: "text-emerald-400",
    cancelled: "text-[var(--havoc-text-dim)]",
    postponed: "text-amber-400",
  };
  return (
    <span className={`text-[10px] uppercase tracking-widest ${styles[status] ?? ""}`}>
      {status === "live" ? "🔴 Live" : status}
    </span>
  );
}

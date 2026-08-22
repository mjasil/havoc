import { getCurrentTournament } from "@/lib/queries/tournament";
import { getLeaderboardData } from "@/lib/queries/public";
import { NotStartedNotice } from "@/components/not-started-notice";

export const metadata = { title: "Leaderboard | HAVOC" };

export default async function LeaderboardPage() {
  const tournament = await getCurrentTournament();

  if (!tournament || tournament.status === "draft" || tournament.status === "reg_open") {
    return (
      <NotStartedNotice
        title="Leaderboard"
        message="The tournament hasn't started yet. Come back once the bracket is live to track eliminations and results."
      />
    );
  }

  const players = await getLeaderboardData(tournament.id);
  const activeCount = players.filter((p) => p.status === "active").length;
  const eliminatedCount = players.filter((p) => p.status === "eliminated").length;
  const champion = players.find((p) => p.status === "champion");

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black tracking-tight text-center mb-2 havoc-glow">
          Leaderboard
        </h1>
        <p className="text-center text-sm text-[var(--havoc-text-dim)] uppercase tracking-widest mb-10">
          {tournament.name}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-10">
          <Stat label="Players Remaining" value={activeCount} />
          <Stat label="Eliminated" value={eliminatedCount} />
          <Stat label="Champion" value={champion ? champion.display_name : "TBD"} isText />
        </div>

        <div className="havoc-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--havoc-border)] text-left text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)]">
                <th className="px-4 py-3 font-medium">Player</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Round</th>
                <th className="px-4 py-3 font-medium text-right">W-L</th>
                <th className="px-4 py-3 font-medium text-right">GF-GA</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => {
                const stats = Array.isArray(p.player_statistics)
                  ? p.player_statistics[0]
                  : p.player_statistics;
                return (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--havoc-border)] last:border-0"
                  >
                    <td className="px-4 py-3 font-medium">{p.display_name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.status === "champion"
                            ? "text-[var(--havoc-accent)]"
                            : p.status === "active"
                              ? "text-emerald-400"
                              : "text-[var(--havoc-text-dim)]"
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--havoc-text-dim)]">{p.current_round}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      {stats ? `${stats.wins}-${stats.losses}` : "0-0"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[var(--havoc-text-dim)]">
                      {stats ? `${stats.goals_for}-${stats.goals_against}` : "0-0"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function Stat({ label, value, isText }: { label: string; value: number | string; isText?: boolean }) {
  return (
    <div className="havoc-card p-4 text-center">
      <p className={isText ? "text-lg font-black" : "text-2xl font-black tabular-nums"}>{value}</p>
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-1">
        {label}
      </p>
    </div>
  );
}

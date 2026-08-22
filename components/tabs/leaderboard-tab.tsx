import type { Tables } from "@/lib/supabase/types";
import { getLeaderboardData } from "@/lib/queries/public";
import { PausedBanner } from "@/components/paused-banner";

export async function LeaderboardTab({ tournament }: { tournament: Tables<"tournaments"> }) {
  if (tournament.status === "draft" || tournament.status === "reg_open") {
    return <EmptyState message="Leaderboard will appear once the tournament begins." />;
  }

  const players = await getLeaderboardData(tournament.id);

  if (players.length === 0) {
    return <EmptyState message="No players yet." />;
  }

  const activeCount = players.filter((p) => p.status === "active").length;
  const eliminatedCount = players.filter((p) => p.status === "eliminated").length;
  const champion = players.find((p) => p.status === "champion");

  return (
    <div className="max-w-3xl mx-auto">
      {tournament.status === "paused" && <PausedBanner />}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <Stat label="Remaining" value={activeCount} />
        <Stat label="Eliminated" value={eliminatedCount} />
        <Stat label="Champion" value={champion ? champion.display_name : "TBD"} isText />
      </div>

      <div className="havoc-card overflow-x-auto">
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
                <tr key={p.id} className="border-b border-[var(--havoc-border)] last:border-0">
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

function EmptyState({ message }: { message: string }) {
  return (
    <div className="max-w-md mx-auto havoc-card p-8 text-center">
      <p className="text-sm text-[var(--havoc-text-dim)]">{message}</p>
    </div>
  );
}

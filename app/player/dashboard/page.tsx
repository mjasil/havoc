import { requirePlayer } from "@/lib/auth/require-player";
import { getPlayerDashboardData } from "@/lib/queries/player";
import { getPlayerAnnouncements } from "@/lib/queries/public";
import { logoutAction } from "@/lib/actions/auth";

export const metadata = { title: "My Dashboard | HAVOC" };

const ROUND_LABELS: Record<number, string> = {
  1: "Round 1",
};

export default async function PlayerDashboardPage() {
  const { player } = await requirePlayer();
  const { stats, currentMatch, history } = await getPlayerDashboardData(player.id);
  const announcements = await getPlayerAnnouncements(player.tournament_id);

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5 flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase">
            Welcome, {player.display_name}
          </p>
          <h1 className="text-2xl font-black tracking-tight">HAVOC</h1>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors border border-[var(--havoc-border)] px-4 py-2"
          >
            Sign Out
          </button>
        </form>
      </header>

      <div className="px-6 py-8 max-w-3xl mx-auto space-y-8">
        <section>
          <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
            My Tournament Status
          </h2>

          {player.status === "eliminated" ? (
            <div className="havoc-card p-6 text-center">
              <p className="text-lg font-black uppercase tracking-wide mb-1">Eliminated</p>
              <p className="text-sm text-[var(--havoc-text-dim)]">
                You were eliminated in Round {player.current_round}. Thanks for competing in HAVOC.
              </p>
            </div>
          ) : player.status === "champion" ? (
            <div className="havoc-card p-6 text-center border-t-2 border-t-[var(--havoc-accent)]">
              <p className="text-2xl font-black uppercase tracking-wide mb-1 havoc-glow">🏆 Champion</p>
              <p className="text-sm text-[var(--havoc-text-dim)]">
                You won HAVOC. Legendary run.
              </p>
            </div>
          ) : currentMatch ? (
            <MatchCard match={currentMatch} playerId={player.id} />
          ) : (
            <div className="havoc-card p-6 text-center">
              <p className="text-sm text-[var(--havoc-text-dim)]">
                No match scheduled yet. Check back once the next round is set.
              </p>
            </div>
          )}
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatBox label="Played" value={stats.matches_played} />
          <StatBox label="Wins" value={stats.wins} />
          <StatBox label="Losses" value={stats.losses} />
          <StatBox label="Goal Diff" value={stats.goals_for - stats.goals_against} signed />
        </section>

        <section>
          <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
            Match History
          </h2>
          {history.length === 0 ? (
            <p className="text-sm text-[var(--havoc-text-dim)]">No completed matches yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((m) => (
                <HistoryRow key={m.id} match={m} playerId={player.id} />
              ))}
            </div>
          )}
        </section>

        {announcements.length > 0 && (
          <section>
            <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
              Announcements
            </h2>
            <div className="space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="havoc-card p-4">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-sm text-[var(--havoc-text-dim)] mt-1">{a.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="pt-4 border-t border-[var(--havoc-border)]">
          <a
            href="/player/profile"
            className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] underline underline-offset-4"
          >
            Profile & Password
          </a>
        </section>
      </div>
    </main>
  );
}

function MatchCard({ match, playerId }: { match: any; playerId: string }) {
  const isPlayer1 = match.player1_id === playerId;
  const opponent = isPlayer1 ? match.player2 : match.player1;
  const roundLabel = ROUND_LABELS[match.round_number] ?? `Round ${match.round_number}`;

  return (
    <div className="havoc-card p-6 border-t-2 border-t-[var(--havoc-accent)]">
      <p className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] mb-4">
        {roundLabel}
      </p>
      <div className="flex items-center justify-center gap-6 mb-4">
        <span className="font-bold text-lg">You</span>
        <span className="text-[var(--havoc-text-dim)] text-sm">VS</span>
        <span className="font-bold text-lg">
          {opponent ? opponent.display_name : "TBD"}
        </span>
      </div>
      <div className="text-center">
        <span
          className={`inline-block text-xs uppercase tracking-widest px-3 py-1.5 border ${
            match.status === "live"
              ? "border-[var(--havoc-accent)] text-[var(--havoc-accent)]"
              : "border-[var(--havoc-border)] text-[var(--havoc-text-dim)]"
          }`}
        >
          {match.status === "live" ? "🔴 Live" : "Upcoming"}
        </span>
      </div>
      {match.scheduled_at && (
        <p className="text-center text-xs text-[var(--havoc-text-dim)] mt-3">
          {new Date(match.scheduled_at).toLocaleString()}
        </p>
      )}
    </div>
  );
}

function HistoryRow({ match, playerId }: { match: any; playerId: string }) {
  const isPlayer1 = match.player1_id === playerId;
  const opponent = isPlayer1 ? match.player2 : match.player1;
  const myScore = isPlayer1 ? match.score1 : match.score2;
  const oppScore = isPlayer1 ? match.score2 : match.score1;
  const won = match.winner_id === playerId;

  return (
    <div className="havoc-card p-4 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium">
          vs {opponent ? opponent.display_name : "Unknown"}
        </p>
        <p className="text-xs text-[var(--havoc-text-dim)]">Round {match.round_number}</p>
      </div>
      <div className="text-right">
        <p className="font-mono font-bold">
          {myScore} — {oppScore}
        </p>
        <p
          className={`text-xs uppercase tracking-widest ${
            won ? "text-emerald-400" : "text-[var(--havoc-accent)]"
          }`}
        >
          {won ? "Won" : "Lost"}
        </p>
      </div>
    </div>
  );
}

function StatBox({ label, value, signed }: { label: string; value: number; signed?: boolean }) {
  const display = signed && value > 0 ? `+${value}` : String(value);
  return (
    <div className="havoc-card p-4 text-center">
      <p className="text-2xl font-black tabular-nums">{display}</p>
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-1">
        {label}
      </p>
    </div>
  );
}

import Link from "next/link";
import { getCurrentTournament, getTournamentStats } from "@/lib/queries/tournament";

export default async function HomePage() {
  const tournament = await getCurrentTournament();

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 79px, var(--havoc-text) 79px, var(--havoc-text) 80px)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,59,48,0.13) 0%, transparent 70%)",
        }}
      />

      <section className="relative px-4 pt-24 pb-16 text-center">
        <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-4">
          {tournament?.organizer_name ?? "RAZEUS7"} [{tournament?.organizer_short ?? "RZ7"}] Presents
        </p>
        <h1 className="text-7xl sm:text-8xl font-black tracking-tight havoc-glow mb-3">
          {tournament?.name ?? "HAVOC"}
        </h1>
        <p className="text-sm sm:text-base text-[var(--havoc-text-dim)] uppercase tracking-widest mb-10">
          {tournament?.subtitle ?? "eFootball Knockout Tournament"}
        </p>

        {tournament ? <StatusBlock tournament={tournament} /> : <NoTournamentBlock />}
      </section>

      <nav className="relative border-t border-[var(--havoc-border)] px-4 py-6">
        <div className="max-w-3xl mx-auto flex flex-wrap justify-center gap-x-8 gap-y-3 text-xs uppercase tracking-widest text-[var(--havoc-text-dim)]">
          <Link href="/tournament" className="hover:text-[var(--havoc-text)] transition-colors">
            Tournament
          </Link>
          <Link href="/bracket" className="hover:text-[var(--havoc-text)] transition-colors">
            Bracket
          </Link>
          <Link href="/matches" className="hover:text-[var(--havoc-text)] transition-colors">
            Matches
          </Link>
          <Link href="/leaderboard" className="hover:text-[var(--havoc-text)] transition-colors">
            Leaderboard
          </Link>
          <Link href="/rules" className="hover:text-[var(--havoc-text)] transition-colors">
            Rules
          </Link>
        </div>
      </nav>
    </main>
  );
}

async function StatusBlock({
  tournament,
}: {
  tournament: NonNullable<Awaited<ReturnType<typeof getCurrentTournament>>>;
}) {
  const stats = await getTournamentStats(tournament.id);
  const slotsRemaining = Math.max(0, tournament.max_players - stats.approvedPlayers);

  switch (tournament.status) {
    case "draft":
      return (
        <div className="max-w-md mx-auto">
          <Badge label="Coming Soon" />
          <p className="text-[var(--havoc-text-dim)] mt-4 text-sm">
            The tournament hasn&apos;t opened for registration yet. Check back soon.
          </p>
        </div>
      );

    case "reg_open":
      return (
        <div className="max-w-md mx-auto">
          <Badge label="Registration Open" pulse />
          <div className="havoc-card p-6 mt-6 text-left">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)]">
                Players
              </span>
              <span className="font-bold">
                {stats.approvedPlayers} / {tournament.max_players}
              </span>
            </div>
            <div className="h-1.5 bg-[var(--havoc-surface-2)] mb-1">
              <div
                className="h-full bg-[var(--havoc-accent)]"
                style={{
                  width: `${Math.min(100, (stats.approvedPlayers / tournament.max_players) * 100)}%`,
                }}
              />
            </div>
            <p className="text-xs text-[var(--havoc-text-dim)]">{slotsRemaining} slots remaining</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <Link
              href="/register"
              className="flex-1 bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 transition-all text-sm text-center"
            >
              Enter HAVOC
            </Link>
            <Link
              href="/bracket"
              className="flex-1 border border-[var(--havoc-border)] font-bold tracking-widest uppercase py-3.5 hover:border-[var(--havoc-text-dim)] transition-all text-sm text-center"
            >
              View Bracket
            </Link>
          </div>
        </div>
      );

    case "reg_closed":
      return (
        <div className="max-w-md mx-auto">
          <Badge label="Registration Closed" />
          <p className="text-[var(--havoc-text-dim)] mt-4 text-sm">
            {stats.approvedPlayers} players locked in. The bracket is being finalized.
          </p>
          <Link
            href="/bracket"
            className="inline-block mt-6 border border-[var(--havoc-border)] font-bold tracking-widest uppercase py-3.5 px-8 hover:border-[var(--havoc-text-dim)] transition-all text-sm"
          >
            View Bracket
          </Link>
        </div>
      );

    case "live":
      return (
        <div className="max-w-md mx-auto">
          <Badge label="Tournament Live" pulse live />
          <div className="grid grid-cols-2 gap-3 mt-6 text-left">
            <MiniStat label="Players Remaining" value={stats.activePlayers} />
            <MiniStat label="Matches Completed" value={stats.matchesCompleted} />
          </div>
          <Link
            href="/bracket"
            className="inline-block mt-8 bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 px-8 hover:brightness-110 transition-all text-sm"
          >
            Watch the Bracket
          </Link>
        </div>
      );

    case "completed":
      return (
        <div className="max-w-md mx-auto">
          <Badge label="Tournament Complete" />
          <Link
            href="/champion"
            className="inline-block mt-6 bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 px-8 hover:brightness-110 transition-all text-sm"
          >
            See the Champion
          </Link>
        </div>
      );

    default:
      return null;
  }
}

function Badge({ label, pulse, live }: { label: string; pulse?: boolean; live?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 border border-[var(--havoc-border)] px-4 py-2 text-xs font-bold uppercase tracking-widest">
      {pulse && (
        <span className="relative flex h-2 w-2">
          {live && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--havoc-accent)] opacity-75" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--havoc-accent)]" />
        </span>
      )}
      {label}
    </span>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="havoc-card p-4">
      <p className="text-2xl font-black tabular-nums">{value}</p>
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-1">
        {label}
      </p>
    </div>
  );
}

function NoTournamentBlock() {
  return (
    <div className="max-w-md mx-auto">
      <Badge label="Tournament Unavailable" />
      <p className="text-[var(--havoc-text-dim)] mt-4 text-sm">
        No tournament has been set up yet.
      </p>
    </div>
  );
}

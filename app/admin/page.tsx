import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament, getTournamentStats } from "@/lib/queries/tournament";
import { logoutAction } from "@/lib/actions/auth";
import { CreateTournamentForm } from "./create-tournament-form";
import { TournamentSettingsPanel } from "./tournament-settings-panel";
import { PauseToggleButton } from "./pause-toggle-button";

export const metadata = {
  title: "Admin Dashboard | HAVOC",
};

export default async function AdminDashboardPage() {
  const { admin } = await requireAdmin();
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-2">
            Welcome, {admin.name}
          </p>
          <h1 className="text-3xl font-black tracking-tight mb-8">
            Set up your first HAVOC tournament
          </h1>
          <CreateTournamentForm />
        </div>
      </main>
    );
  }

  const stats = await getTournamentStats(tournament.id);

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5 flex items-center justify-between">
        <div>
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase">
            Organizer Dashboard
          </p>
          <h1 className="text-2xl font-black tracking-tight">{tournament.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <PauseToggleButton tournamentId={tournament.id} status={tournament.status} />
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors border border-[var(--havoc-border)] px-4 py-2"
            >
              Sign Out
            </button>
          </form>
        </div>
      </header>

      <div className="px-6 py-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
          <StatCard label="Registrations" value={stats.totalRegistrations} href="/admin/registrations?status=all" />
          <StatCard
            label="Pending Review"
            value={stats.pendingRegistrations}
            accent={stats.pendingRegistrations > 0}
            href="/admin/registrations?status=pending"
          />
          <StatCard label="Approved Players" value={stats.approvedPlayers} />
          <StatCard label="Active" value={stats.activePlayers} />
          <StatCard label="Matches Done" value={stats.matchesCompleted} />
          <StatCard label="Upcoming" value={stats.matchesUpcoming} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <TournamentSettingsPanel tournament={tournament} approvedPlayers={stats.approvedPlayers} />

          <div className="havoc-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)]">
                Capacity
              </h2>
              <Link
                href="/admin/players"
                className="text-xs uppercase tracking-widest text-[var(--havoc-accent)] hover:underline"
              >
                View All Players →
              </Link>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-4xl font-black">{stats.approvedPlayers}</span>
              <span className="text-xl text-[var(--havoc-text-dim)]">/ {tournament.max_players}</span>
            </div>
            <div className="h-2 bg-[var(--havoc-surface-2)] mb-3">
              <div
                className="h-full bg-[var(--havoc-accent)]"
                style={{
                  width: `${Math.min(100, (stats.approvedPlayers / tournament.max_players) * 100)}%`,
                }}
              />
            </div>
            <p className="text-sm text-[var(--havoc-text-dim)]">
              {Math.max(0, tournament.max_players - stats.approvedPlayers)} slots remaining
            </p>

            <div className="mt-6 pt-6 border-t border-[var(--havoc-border)] space-y-3">
              <StatusRow label="Registration Status" value={statusLabel(tournament.status)} />
              <StatusRow label="Bracket Generated" value={tournament.bracket_generated ? "Yes" : "Not yet"} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  accent,
  href,
}: {
  label: string;
  value: number;
  accent?: boolean;
  href?: string;
}) {
  const content = (
    <>
      <p className="text-2xl font-black tabular-nums">{value}</p>
      <p
        className={`text-[10px] uppercase tracking-widest mt-1 ${
          accent ? "text-[var(--havoc-accent)]" : "text-[var(--havoc-text-dim)]"
        }`}
      >
        {label}
      </p>
    </>
  );

  if (href) {
    return (
      <Link href={href} className="havoc-card p-4 block hover:border-[var(--havoc-text-dim)] transition-colors">
        {content}
      </Link>
    );
  }

  return <div className="havoc-card p-4">{content}</div>;
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[var(--havoc-text-dim)]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    draft: "Draft",
    reg_open: "Registration Open",
    reg_closed: "Registration Closed",
    live: "Tournament Live",
    paused: "Paused",
    completed: "Completed",
  };
  return labels[status] ?? status;
}

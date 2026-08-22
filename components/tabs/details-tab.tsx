import Image from "next/image";
import type { Tables } from "@/lib/supabase/types";
import { getTournamentStats } from "@/lib/queries/tournament";
import { getPublicAnnouncements } from "@/lib/queries/public";

export async function DetailsTab({ tournament }: { tournament: Tables<"tournaments"> }) {
  const stats = await getTournamentStats(tournament.id);
  const slotsRemaining = Math.max(0, tournament.max_players - stats.approvedPlayers);
  const announcements = await getPublicAnnouncements(tournament.id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center relative">
        <Image
          src="/brand/rz7-logo.png"
          alt={`${tournament.organizer_short} logo`}
          width={96}
          height={87}
          className="mx-auto mb-4"
          priority
        />
        <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-3">
          {tournament.organizer_name} [{tournament.organizer_short}] Presents
        </p>
        <h2 className="text-6xl font-black tracking-tight havoc-glow mb-2">{tournament.name}</h2>
        <p className="text-sm text-[var(--havoc-text-dim)] uppercase tracking-widest">
          {tournament.subtitle}
        </p>
      </div>

      <div className="flex justify-center">
        <StatusBadge status={tournament.status} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <InfoCard label="Format" value="Full Knockout" />
        <InfoCard label="Max Players" value={String(tournament.max_players)} />
        <InfoCard label="Registered" value={`${stats.approvedPlayers}/${tournament.max_players}`} />
        <InfoCard label="Slots Left" value={String(slotsRemaining)} />
      </div>

      {tournament.status === "reg_open" && (
        <div className="havoc-card p-6 text-center">
          <p className="text-sm text-[var(--havoc-text-dim)] mb-4">
            Registration is open — sign up to compete.
          </p>
          <a
            href="/login"
            className="inline-block bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3 px-8 hover:brightness-110 transition-all text-sm"
          >
            Register Now
          </a>
        </div>
      )}

      {tournament.status === "live" && (
        <div className="text-center">
          <a
            href="/live"
            className="inline-block bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3 px-8 hover:brightness-110 transition-all text-sm"
          >
            🔴 Watch Live
          </a>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-sm">
        <DateRow label="Registration Deadline" value={tournament.reg_end} />
        <DateRow label="Tournament Starts" value={tournament.tournament_start} />
      </div>

      {announcements.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-3">
            Announcements
          </h3>
          <div className="space-y-2">
            {announcements.map((a) => (
              <div key={a.id} className="havoc-card p-4">
                <p className="text-sm font-medium">{a.title}</p>
                <p className="text-sm text-[var(--havoc-text-dim)] mt-1">{a.body}</p>
                <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-2">
                  {new Date(a.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    draft: "Coming Soon",
    reg_open: "Registration Open",
    reg_closed: "Registration Closed",
    live: "Tournament Live",
    paused: "Tournament Paused",
    completed: "Tournament Complete",
  };
  const isLive = status === "live";
  const isPaused = status === "paused";
  return (
    <span
      className={`inline-flex items-center gap-2 border px-4 py-2 text-xs font-bold uppercase tracking-widest ${
        isPaused ? "border-amber-400 text-amber-400" : "border-[var(--havoc-border)]"
      }`}
    >
      {(status === "reg_open" || isLive) && (
        <span className="relative flex h-2 w-2">
          {isLive && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--havoc-accent)] opacity-75" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--havoc-accent)]" />
        </span>
      )}
      {isPaused && <span className="text-sm leading-none">⏸</span>}
      {labels[status] ?? status}
    </span>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="havoc-card p-4 text-center">
      <p className="text-xl font-black">{value}</p>
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-1">
        {label}
      </p>
    </div>
  );
}

function DateRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="havoc-card p-4">
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
        {label}
      </p>
      <p className="font-medium">
        {value ? new Date(value).toLocaleString() : "TBA"}
      </p>
    </div>
  );
}

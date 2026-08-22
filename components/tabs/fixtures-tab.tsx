import type { Tables } from "@/lib/supabase/types";
import { getBracketMatches } from "@/lib/queries/public";
import { PausedBanner } from "@/components/paused-banner";

export async function FixturesTab({ tournament }: { tournament: Tables<"tournaments"> }) {
  if (tournament.status === "draft" || tournament.status === "reg_open") {
    return <EmptyState message="Fixtures will appear once the bracket is generated." />;
  }

  const matches = await getBracketMatches(tournament.id);

  if (matches.length === 0) {
    return <EmptyState message="No matches scheduled yet." />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {tournament.status === "paused" && <PausedBanner />}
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
          {m.status === "upcoming" && m.scheduled_at && (
            <p className="text-[10px] text-center text-[var(--havoc-text-dim)] mt-2">
              {new Date(m.scheduled_at).toLocaleString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          )}
        </div>
      ))}
    </div>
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

function EmptyState({ message }: { message: string }) {
  return (
    <div className="max-w-md mx-auto havoc-card p-8 text-center">
      <p className="text-sm text-[var(--havoc-text-dim)]">{message}</p>
    </div>
  );
}

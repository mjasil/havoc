import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { PlayerActionsPanel } from "./player-actions-panel";

export const metadata = { title: "Player Details | HAVOC Admin" };

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: player } = await supabase
    .from("players")
    .select("*, player_statistics(*), registrations(*)")
    .eq("id", id)
    .maybeSingle();

  if (!player) notFound();

  const stats = Array.isArray(player.player_statistics)
    ? player.player_statistics[0]
    : player.player_statistics;
  const registration = Array.isArray(player.registrations)
    ? player.registrations[0]
    : player.registrations;

  const { data: matches } = await supabase
    .from("matches")
    .select("*, player1:player1_id(display_name, player_code), player2:player2_id(display_name, player_code)")
    .or(`player1_id.eq.${id},player2_id.eq.${id}`)
    .order("round_number", { ascending: true });

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5">
        <Link
          href="/admin/players"
          className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors"
        >
          ← Players
        </Link>
        <div className="flex items-center gap-3 mt-1">
          <h1 className="text-2xl font-black tracking-tight">{player.display_name}</h1>
          <span className="font-mono text-sm text-[var(--havoc-text-dim)]">
            {player.player_code}
          </span>
        </div>
      </header>

      <div className="px-6 py-8 max-w-4xl mx-auto grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="havoc-card p-6">
            <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
              Player Details
            </h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <Detail label="Player ID" value={player.player_code} mono />
              <Detail label="eFootball ID" value={player.efootball_id} />
              <Detail label="Status" value={player.status} />
              <Detail label="Current Round" value={String(player.current_round)} />
              <Detail label="Seed" value={player.seed ? String(player.seed) : "—"} />
              <Detail
                label="Joined"
                value={new Date(player.created_at).toLocaleDateString()}
              />
              {registration && (
                <>
                  <Detail label="Phone" value={registration.phone ?? "—"} />
                  <Detail label="Email" value={registration.email ?? "—"} />
                  <Detail label="Contact Pref" value={registration.contact_pref ?? "—"} />
                </>
              )}
            </dl>
            {registration?.additional_info && (
              <div className="mt-4 pt-4 border-t border-[var(--havoc-border)]">
                <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
                  Additional Info
                </p>
                <p className="text-sm">{registration.additional_info}</p>
              </div>
            )}
          </div>

          <div className="havoc-card p-6">
            <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
              Stats
            </h2>
            <div className="grid grid-cols-4 gap-3">
              <MiniStat label="Played" value={stats?.matches_played ?? 0} />
              <MiniStat label="Wins" value={stats?.wins ?? 0} />
              <MiniStat label="Losses" value={stats?.losses ?? 0} />
              <MiniStat
                label="Goal Diff"
                value={(stats?.goals_for ?? 0) - (stats?.goals_against ?? 0)}
              />
            </div>
          </div>

          <div className="havoc-card p-6">
            <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
              Match History
            </h2>
            {!matches || matches.length === 0 ? (
              <p className="text-sm text-[var(--havoc-text-dim)]">No matches yet.</p>
            ) : (
              <div className="space-y-2">
                {matches.map((m) => {
                  const isP1 = m.player1_id === id;
                  const opponent = isP1 ? m.player2 : m.player1;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-sm py-2 border-b border-[var(--havoc-border)] last:border-0"
                    >
                      <span>
                        Round {m.round_number} vs{" "}
                        {opponent ? opponent.display_name : "TBD"}
                      </span>
                      <span className="font-mono text-[var(--havoc-text-dim)]">
                        {m.status === "completed" ? `${m.score1}-${m.score2}` : m.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <PlayerActionsPanel playerId={player.id} status={player.status} />
      </div>
    </main>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-0.5">
        {label}
      </dt>
      <dd className={mono ? "font-mono font-bold" : ""}>{value}</dd>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <p className="text-xl font-black tabular-nums">{value}</p>
      <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-0.5">
        {label}
      </p>
    </div>
  );
}

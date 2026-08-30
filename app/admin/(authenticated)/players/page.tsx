import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import { PlayerRowActions } from "./player-row-actions";

export const metadata = { title: "Players | HAVOC Admin" };

export default async function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const tournament = await getCurrentTournament();
  const params = await searchParams;
  const q = (params.q ?? "").trim();

  if (!tournament) {
    return (
      <main className="min-h-screen bg-[var(--havoc-bg)] px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const supabase = await createClient();
  let query = supabase
    .from("players")
    .select("*, player_statistics(*)")
    .eq("tournament_id", tournament.id)
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(
      `display_name.ilike.%${q}%,player_code.ilike.%${q}%,efootball_id.ilike.%${q}%`
    );
  }

  const { data: players } = await query;

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5">
        <Link
          href="/admin"
          className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors"
        >
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-black tracking-tight mt-1">Players</h1>
      </header>

      <div className="px-6 py-8 max-w-5xl mx-auto">
        <form className="mb-6">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by name, Player ID, or eFootball ID…"
            className="w-full bg-[var(--havoc-surface)] border border-[var(--havoc-border)] px-4 py-3 text-sm text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
          />
        </form>

        {!players || players.length === 0 ? (
          <p className="text-[var(--havoc-text-dim)] text-sm">
            {q ? "No players match that search." : "No approved players yet."}
          </p>
        ) : (
          <div className="havoc-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--havoc-border)] text-left text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)]">
                  <th className="px-4 py-3 font-medium">Player ID</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">eFootball ID</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Round</th>
                  <th className="px-4 py-3 font-medium text-right">W-L</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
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
                      className="border-b border-[var(--havoc-border)] last:border-0 hover:bg-[var(--havoc-surface-2)] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/players/${p.id}`}
                          className="font-mono font-bold hover:text-[var(--havoc-accent)] transition-colors"
                        >
                          {p.player_code}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{p.display_name}</td>
                      <td className="px-4 py-3 text-[var(--havoc-text-dim)]">{p.efootball_id}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-[var(--havoc-text-dim)]">{p.current_round}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        {stats ? `${stats.wins}-${stats.losses}` : "0-0"}
                      </td>
                      <td className="px-4 py-3">
                        <PlayerRowActions playerId={p.id} status={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

function StatusPill({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "text-emerald-400",
    eliminated: "text-[var(--havoc-text-dim)]",
    suspended: "text-[var(--havoc-accent)]",
    champion: "text-[var(--havoc-accent)]",
  };
  return (
    <span className={`text-xs uppercase tracking-widest ${colors[status] ?? ""}`}>
      {status}
    </span>
  );
}

import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import { MatchRow } from "./match-row";

export const metadata = { title: "Matches | HAVOC Admin" };

export default async function AdminMatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const tournament = await getCurrentTournament();
  const params = await searchParams;
  const statusFilter = params.status ?? "upcoming";

  if (!tournament) {
    return (
      <main className="px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  if (!tournament.bracket_generated) {
    return (
      <main className="px-6 py-8">
        <h1 className="text-2xl font-black tracking-tight mb-2">Matches</h1>
        <p className="text-sm text-[var(--havoc-text-dim)]">
          Generate the bracket first —{" "}
          <Link href="/admin/bracket" className="text-[var(--havoc-accent)] underline">
            go to Bracket
          </Link>
          .
        </p>
      </main>
    );
  }

  const supabase = await createClient();
  let query = supabase
    .from("matches")
    .select(
      "*, player1:player1_id(id, display_name, player_code), player2:player2_id(id, display_name, player_code)"
    )
    .eq("tournament_id", tournament.id)
    .order("round_number", { ascending: true })
    .order("bracket_slot", { ascending: true });

  if (statusFilter !== "all") {
    query = query.eq(
      "status",
      statusFilter as "upcoming" | "live" | "completed" | "cancelled" | "postponed"
    );
  }

  const { data: matches } = await query;
  const playableMatches = (matches ?? []).filter((m) => m.player1_id && m.player2_id && !m.is_bye);

  return (
    <main className="px-6 py-8">
      <h1 className="text-2xl font-black tracking-tight mb-6">Matches</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {(["upcoming", "live", "completed", "all"] as const).map((s) => (
          <Link
            key={s}
            href={`/admin/matches?status=${s}`}
            className={`text-xs uppercase tracking-widest px-4 py-2 border transition-colors ${
              statusFilter === s
                ? "border-[var(--havoc-accent)] text-[var(--havoc-accent)]"
                : "border-[var(--havoc-border)] text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      {playableMatches.length === 0 ? (
        <p className="text-sm text-[var(--havoc-text-dim)]">
          No {statusFilter !== "all" ? statusFilter : ""} matches with both players set.
        </p>
      ) : (
        <div className="space-y-3 max-w-2xl">
          {playableMatches.map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </div>
      )}
    </main>
  );
}

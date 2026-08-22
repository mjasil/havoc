import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { LiveScoreboard } from "./live-scoreboard";

export const metadata = { title: "Live | HAVOC" };

export default async function LivePage() {
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: liveMatches } = await supabase
    .from("matches")
    .select(
      "id, round_number, live_score1, live_score2, player1:player1_id(display_name), player2:player2_id(display_name)"
    )
    .eq("tournament_id", tournament.id)
    .eq("status", "live");

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <SiteHeader
        organizerName={tournament.organizer_name}
        organizerShort={tournament.organizer_short}
        tournamentName={tournament.name}
      />
      <div className="px-4 py-10 max-w-2xl mx-auto">
        <h1 className="text-3xl font-black tracking-tight text-center mb-8 havoc-glow">
          Live Now
        </h1>
        <LiveScoreboard initialMatches={liveMatches ?? []} />
      </div>
    </main>
  );
}

import { getCurrentTournament } from "@/lib/queries/tournament";
import { SiteHeader } from "@/components/site-header";
import { HomeTabs } from "./home-tabs";
import { DetailsTab } from "@/components/tabs/details-tab";
import { LeaderboardTab } from "@/components/tabs/leaderboard-tab";
import { FixturesTab } from "@/components/tabs/fixtures-tab";

export default async function HomePage() {
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="min-h-screen bg-[var(--havoc-bg)]">
        <SiteHeader organizerName="RAZEUS7" organizerShort="RZ7" tournamentName="HAVOC" />
        <div className="px-4 py-20 text-center">
          <p className="text-[var(--havoc-text-dim)]">No tournament has been set up yet.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] relative">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 79px, var(--havoc-text) 79px, var(--havoc-text) 80px)",
        }}
      />
      <SiteHeader
        organizerName={tournament.organizer_name}
        organizerShort={tournament.organizer_short}
        tournamentName={tournament.name}
      />

      <div className="relative px-4 py-8 max-w-6xl mx-auto">
        <HomeTabs
          details={<DetailsTab tournament={tournament} />}
          leaderboard={<LeaderboardTab tournament={tournament} />}
          fixtures={<FixturesTab tournament={tournament} />}
        />
      </div>

      <footer className="relative border-t border-[var(--havoc-border)] px-4 py-6 text-center">
        <a
          href="/rules"
          className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] underline underline-offset-4"
        >
          Tournament Rules
        </a>
      </footer>
    </main>
  );
}

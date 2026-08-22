import { getCurrentTournament, getTournamentStats } from "@/lib/queries/tournament";
import { RegistrationForm } from "./registration-form";
import { BackButton } from "@/components/back-button";

export const metadata = {
  title: "Register | HAVOC",
  description: "Register for HAVOC, the eFootball Knockout Tournament organized by RAZEUS7 [RZ7].",
};

export default async function RegisterPage() {
  const tournament = await getCurrentTournament();

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-4 left-4 z-10">
        <BackButton fallbackHref="/" label="Home" />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 79px, var(--havoc-text) 79px, var(--havoc-text) 80px)",
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-3">
            {tournament?.organizer_name ?? "RAZEUS7"} [{tournament?.organizer_short ?? "RZ7"}] Presents
          </p>
          <h1 className="text-5xl font-black tracking-tight havoc-glow">
            {tournament?.name ?? "HAVOC"}
          </h1>
          <p className="text-sm text-[var(--havoc-text-dim)] mt-2 uppercase tracking-wider">
            Player Registration
          </p>
        </div>

        {!tournament || tournament.status !== "reg_open" ? (
          <ClosedNotice status={tournament?.status ?? "draft"} />
        ) : (
          <RegistrationBody tournamentId={tournament.id} maxPlayers={tournament.max_players} />
        )}
      </div>
    </main>
  );
}

async function RegistrationBody({
  tournamentId,
  maxPlayers,
}: {
  tournamentId: string;
  maxPlayers: number;
}) {
  const stats = await getTournamentStats(tournamentId);
  const isFull = stats.approvedPlayers >= maxPlayers;

  if (isFull) {
    return (
      <div className="havoc-card p-8 text-center border-t-2 border-t-[var(--havoc-accent)]">
        <p className="text-sm uppercase tracking-widest text-[var(--havoc-accent)] font-bold mb-2">
          Tournament Full
        </p>
        <p className="text-sm text-[var(--havoc-text-dim)]">
          All {maxPlayers} slots have been filled. Check back for the next HAVOC season.
        </p>
      </div>
    );
  }

  return <RegistrationForm />;
}

function ClosedNotice({ status }: { status: string }) {
  const messages: Record<string, string> = {
    draft: "Registration hasn't opened yet. Check back soon.",
    reg_closed: "Registration is closed. The bracket is being finalized.",
    live: "The tournament is already underway — registration is closed.",
    completed: "This tournament has concluded.",
  };

  return (
    <div className="havoc-card p-8 text-center">
      <p className="text-sm text-[var(--havoc-text-dim)]">
        {messages[status] ?? "Registration is not currently open."}
      </p>
    </div>
  );
}

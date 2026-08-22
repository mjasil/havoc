import { getCurrentTournament } from "@/lib/queries/tournament";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Rules | HAVOC" };

const SECTIONS: { key: string; label: string }[] = [
  { key: "eligibility", label: "Eligibility" },
  { key: "matchRules", label: "Match Rules" },
  { key: "matchDuration", label: "Match Duration" },
  { key: "connectionRules", label: "Connection Rules" },
  { key: "disconnectionRules", label: "Disconnection Rules" },
  { key: "lateArrival", label: "Late Arrival" },
  { key: "resultSubmission", label: "Result Submission" },
  { key: "fairPlay", label: "Fair Play" },
  { key: "cheatingPenalties", label: "Cheating & Penalties" },
  { key: "adminDecisions", label: "Admin Decisions" },
];

export default async function RulesPage() {
  const tournament = await getCurrentTournament();
  const rules = (tournament?.rules as Record<string, string>) ?? {};
  const filled = SECTIONS.filter((s) => rules[s.key]?.trim());

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <SiteHeader
        organizerName={tournament?.organizer_name ?? "RAZEUS7"}
        organizerShort={tournament?.organizer_short ?? "RZ7"}
        tournamentName={tournament?.name ?? "HAVOC"}
      />
      <div className="px-4 py-10 max-w-2xl mx-auto">
        <h1 className="text-3xl font-black tracking-tight mb-8 text-center havoc-glow">
          Tournament Rules
        </h1>
        {filled.length === 0 ? (
          <p className="text-sm text-[var(--havoc-text-dim)] text-center">
            Rules haven&apos;t been published yet.
          </p>
        ) : (
          <div className="space-y-6">
            {filled.map((s) => (
              <div key={s.key} className="havoc-card p-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--havoc-accent)] mb-2">
                  {s.label}
                </h2>
                <p className="text-sm text-[var(--havoc-text-dim)] whitespace-pre-line leading-relaxed">
                  {rules[s.key]}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

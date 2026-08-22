import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { RulesForm } from "./rules-form";

export const metadata = { title: "Rules | HAVOC Admin" };

export default async function AdminRulesPage() {
  await requireAdmin();
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const rules = (tournament.rules as Record<string, string>) ?? {};

  return (
    <main className="px-6 py-8 max-w-2xl">
      <h1 className="text-2xl font-black tracking-tight mb-1">Rules</h1>
      <p className="text-sm text-[var(--havoc-text-dim)] mb-6">
        These appear on the public Rules page. Leave a section blank to hide it.
      </p>
      <RulesForm tournamentId={tournament.id} rules={rules} />
    </main>
  );
}

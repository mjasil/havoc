import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import { AnnouncementForm } from "./announcement-form";
import { AnnouncementRow } from "./announcement-row";

export const metadata = { title: "Announcements | HAVOC Admin" };

export default async function AnnouncementsPage() {
  await requireAdmin();
  const tournament = await getCurrentTournament();

  if (!tournament) {
    return (
      <main className="px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("tournament_id", tournament.id)
    .order("created_at", { ascending: false });

  return (
    <main className="px-6 py-8 max-w-2xl">
      <h1 className="text-2xl font-black tracking-tight mb-6">Announcements</h1>

      <AnnouncementForm tournamentId={tournament.id} />

      <div className="mt-8 space-y-3">
        {!announcements || announcements.length === 0 ? (
          <p className="text-sm text-[var(--havoc-text-dim)]">No announcements yet.</p>
        ) : (
          announcements.map((a) => <AnnouncementRow key={a.id} announcement={a} />)
        )}
      </div>
    </main>
  );
}

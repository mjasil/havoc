import { requireAdmin } from "@/lib/auth/require-admin";
import { getCurrentTournament } from "@/lib/queries/tournament";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { RegistrationRow } from "./registration-row";

export const metadata = { title: "Registrations | HAVOC Admin" };

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const tournament = await getCurrentTournament();
  const params = await searchParams;
  const statusFilter = params.status ?? "pending";

  if (!tournament) {
    return (
      <main className="min-h-screen bg-[var(--havoc-bg)] px-6 py-8">
        <p className="text-[var(--havoc-text-dim)]">No tournament set up yet.</p>
      </main>
    );
  }

  const supabase = await createClient();
  let query = supabase
    .from("registrations")
    .select("*")
    .eq("tournament_id", tournament.id)
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query = query.eq(
      "status",
      statusFilter as "pending" | "approved" | "rejected" | "suspended"
    );
  }

  const { data: registrations } = await query;

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5 flex items-center justify-between">
        <div>
          <Link
            href="/admin"
            className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors"
          >
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-black tracking-tight mt-1">Registrations</h1>
        </div>
      </header>

      <div className="px-6 py-8 max-w-5xl mx-auto">
        <div className="flex gap-2 mb-6">
          {(["pending", "approved", "rejected", "all"] as const).map((s) => (
            <Link
              key={s}
              href={`/admin/registrations?status=${s}`}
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

        {!registrations || registrations.length === 0 ? (
          <p className="text-[var(--havoc-text-dim)] text-sm">
            No {statusFilter !== "all" ? statusFilter : ""} registrations.
          </p>
        ) : (
          <div className="space-y-3">
            {registrations.map((reg) => (
              <RegistrationRow key={reg.id} registration={reg} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

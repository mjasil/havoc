import Link from "next/link";
import { requirePlayer } from "@/lib/auth/require-player";
import { ChangePasswordForm } from "./change-password-form";

export const metadata = { title: "My Profile | HAVOC" };

export default async function PlayerProfilePage() {
  const { player } = await requirePlayer();

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)]">
      <header className="border-b border-[var(--havoc-border)] px-6 py-5">
        <Link
          href="/player/dashboard"
          className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors"
        >
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-black tracking-tight mt-1">My Profile</h1>
      </header>

      <div className="px-6 py-8 max-w-md mx-auto space-y-6">
        <div className="havoc-card p-6">
          <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
            Profile
          </h2>
          <dl className="space-y-3 text-sm">
            <Row label="Name" value={player.display_name} />
            <Row label="Player ID" value={player.player_code} mono />
            <Row label="eFootball ID" value={player.efootball_id} />
            <Row label="Status" value={player.status} />
          </dl>
        </div>

        <div className="havoc-card p-6">
          <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-4">
            Change Password
          </h2>
          <ChangePasswordForm />
        </div>
      </div>
    </main>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-[var(--havoc-text-dim)]">{label}</dt>
      <dd className={mono ? "font-mono font-bold" : "font-medium"}>{value}</dd>
    </div>
  );
}

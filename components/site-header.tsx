import Link from "next/link";
import Image from "next/image";

export function SiteHeader({
  organizerName,
  organizerShort,
  tournamentName,
}: {
  organizerName: string;
  organizerShort: string;
  tournamentName: string;
}) {
  return (
    <header className="border-b border-[var(--havoc-border)] px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 bg-[var(--havoc-bg)]/95 backdrop-blur z-10">
      <div className="flex items-center gap-3">
        <Image
          src="/brand/rz7-logo.png"
          alt={`${organizerShort} logo`}
          width={40}
          height={36}
          className="shrink-0"
          priority
        />
        <div>
          <p className="text-[10px] tracking-[0.25em] text-[var(--havoc-text-dim)] uppercase leading-none">
            {organizerName} [{organizerShort}]
          </p>
          <h1 className="text-lg font-black tracking-tight leading-tight">{tournamentName}</h1>
        </div>
      </div>
      <Link
        href="/login"
        className="text-xs font-bold uppercase tracking-widest border border-[var(--havoc-border)] px-4 py-2.5 hover:border-[var(--havoc-accent)] hover:text-[var(--havoc-accent)] transition-colors shrink-0"
      >
        Login / Register
      </Link>
    </header>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BackButton } from "@/components/back-button";

export function SiteHeader({
  organizerName,
  organizerShort,
  tournamentName,
}: {
  organizerName: string;
  organizerShort: string;
  tournamentName: string;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="border-b border-[var(--havoc-border)] px-4 sm:px-6 py-3 sticky top-0 bg-[var(--havoc-bg)]/95 backdrop-blur z-10">
      {!isHome && (
        <div className="mb-2">
          <BackButton fallbackHref="/" label="Home" />
        </div>
      )}
      <div className="flex items-center justify-between">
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
      </div>
    </header>
  );
}

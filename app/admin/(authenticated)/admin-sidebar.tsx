"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/players", label: "Players" },
  { href: "/admin/bracket", label: "Bracket" },
  { href: "/admin/matches", label: "Matches" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/rules", label: "Rules" },
  { href: "/admin/audit-logs", label: "Audit Logs" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className="w-52 shrink-0 border-r border-[var(--havoc-border)] py-6 hidden md:block">
      <div className="px-4 mb-6">
        <p className="text-[10px] tracking-[0.25em] text-[var(--havoc-text-dim)] uppercase">
          HAVOC
        </p>
        <p className="text-xs font-bold uppercase tracking-widest">Admin</p>
      </div>
      <ul className="space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block px-4 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors border-l-2 ${
                  active
                    ? "border-[var(--havoc-accent)] text-[var(--havoc-text)] bg-[var(--havoc-surface)]"
                    : "border-transparent text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { BackButton } from "@/components/back-button";

export function AdminBackBar() {
  const pathname = usePathname();

  if (pathname === "/admin") return null;

  return (
    <div className="border-b border-[var(--havoc-border)] px-6 py-3">
      <BackButton fallbackHref="/admin" label="Dashboard" />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";

/**
 * Goes back to wherever the person actually came from (browser history)
 * rather than a hardcoded "parent" route — so it's correct whether they
 * arrived via the sidebar, a shared link, or a search result. Falls back
 * to `fallbackHref` only when there's no history to go back to (e.g. this
 * was the first page loaded in the tab).
 */
export function BackButton({
  fallbackHref,
  label = "Back",
}: {
  fallbackHref: string;
  label?: string;
}) {
  const router = useRouter();

  function handleClick() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors inline-flex items-center gap-1"
    >
      ← {label}
    </button>
  );
}

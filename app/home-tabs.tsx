"use client";

import { useState, useEffect, type ReactNode } from "react";

type TabId = "details" | "leaderboard" | "fixtures";

function getInitialTab(): TabId {
  if (typeof window === "undefined") return "details";
  const hash = window.location.hash.replace("#", "");
  if (hash === "leaderboard" || hash === "fixtures") return hash;
  return "details";
}

export function HomeTabs({
  details,
  leaderboard,
  fixtures,
}: {
  details: ReactNode;
  leaderboard: ReactNode;
  fixtures: ReactNode;
}) {
  const [active, setActive] = useState<TabId>("details");

  useEffect(() => {
    setActive(getInitialTab());
  }, []);

  const tabs: { id: TabId; label: string }[] = [
    { id: "details", label: "Details" },
    { id: "leaderboard", label: "Leaderboard" },
    { id: "fixtures", label: "Fixtures" },
  ];

  return (
    <div>
      <div className="flex border-b border-[var(--havoc-border)] mb-8 sticky top-[65px] bg-[var(--havoc-bg)]/95 backdrop-blur z-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActive(tab.id);
              window.history.replaceState(null, "", tab.id === "details" ? "/" : `/#${tab.id}`);
            }}
            className={`flex-1 py-3.5 text-xs font-bold uppercase tracking-widest transition-colors ${
              active === tab.id
                ? "text-[var(--havoc-text)] border-b-2 border-[var(--havoc-accent)]"
                : "text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={active === "details" ? "" : "hidden"}>{details}</div>
      <div className={active === "leaderboard" ? "" : "hidden"}>{leaderboard}</div>
      <div className={active === "fixtures" ? "" : "hidden"}>{fixtures}</div>
    </div>
  );
}

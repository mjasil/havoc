"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LiveMatch = {
  id: string;
  round_number: number;
  live_score1: number | null;
  live_score2: number | null;
  player1: { display_name: string } | null;
  player2: { display_name: string } | null;
};

export function LiveScoreboard({ initialMatches }: { initialMatches: LiveMatch[] }) {
  const [matches, setMatches] = useState(initialMatches);

  useEffect(() => {
    const supabase = createClient();

    // Poll every 8s — simple and reliable, no realtime subscription
    // infrastructure required for something this low-frequency.
    const interval = setInterval(async () => {
      const { data } = await supabase
        .from("matches")
        .select(
          "id, round_number, live_score1, live_score2, player1:player1_id(display_name), player2:player2_id(display_name)"
        )
        .eq("status", "live");
      if (data) setMatches(data as unknown as LiveMatch[]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  if (matches.length === 0) {
    return (
      <div className="havoc-card p-8 text-center">
        <p className="text-sm text-[var(--havoc-text-dim)]">
          No matches are live right now. Check back during tournament hours.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {matches.map((m) => (
        <div key={m.id} className="havoc-card p-6 border-t-2 border-t-[var(--havoc-accent)]">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--havoc-accent)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--havoc-accent)]" />
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--havoc-accent)]">
              Live — Round {m.round_number}
            </span>
          </div>
          <div className="flex items-center justify-center gap-6 text-2xl font-black">
            <span className="text-right flex-1">{m.player1?.display_name ?? "TBD"}</span>
            <span className="font-mono tabular-nums px-3">
              {m.live_score1 ?? 0} — {m.live_score2 ?? 0}
            </span>
            <span className="text-left flex-1">{m.player2?.display_name ?? "TBD"}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

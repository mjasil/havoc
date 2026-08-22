"use client";

import { useActionState, useState } from "react";
import { generateBracketAction } from "@/lib/actions/bracket";

export function GenerateBracketPanel({
  tournamentId,
  activePlayers,
}: {
  tournamentId: string;
  activePlayers: number;
}) {
  const [state, formAction, pending] = useActionState(generateBracketAction, {
    error: null,
    success: false,
    summary: null,
  });
  const [mode, setMode] = useState<"random" | "manual">("random");
  const [confirming, setConfirming] = useState(false);

  if (state.success && state.summary) {
    return (
      <div className="havoc-card p-6 border-t-2 border-t-emerald-500">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-400 mb-3">
          Bracket Generated
        </p>
        <p className="text-sm text-[var(--havoc-text-dim)]">
          {state.summary.playerCount} players seeded into a {state.summary.bracketSize}-slot
          bracket
          {state.summary.byeCount > 0 && ` (${state.summary.byeCount} byes)`}.
        </p>
      </div>
    );
  }

  if (activePlayers < 2) {
    return (
      <div className="havoc-card p-6">
        <p className="text-sm text-[var(--havoc-text-dim)]">
          Need at least 2 approved players before generating a bracket. Currently:{" "}
          {activePlayers}.
        </p>
      </div>
    );
  }

  return (
    <div className="havoc-card p-6">
      <p className="text-sm mb-1">
        <span className="font-bold">{activePlayers}</span> approved players ready.
      </p>
      <p className="text-xs text-[var(--havoc-text-dim)] mb-5">
        This creates every round&apos;s matches, seeds players, and handles BYEs
        automatically for non-power-of-two counts.
      </p>

      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setMode("random")}
          className={`flex-1 text-xs font-bold uppercase tracking-widest py-2.5 border transition-colors ${
            mode === "random"
              ? "border-[var(--havoc-accent)] text-[var(--havoc-accent)]"
              : "border-[var(--havoc-border)] text-[var(--havoc-text-dim)]"
          }`}
        >
          Random Draw
        </button>
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={`flex-1 text-xs font-bold uppercase tracking-widest py-2.5 border transition-colors ${
            mode === "manual"
              ? "border-[var(--havoc-accent)] text-[var(--havoc-accent)]"
              : "border-[var(--havoc-border)] text-[var(--havoc-text-dim)]"
          }`}
        >
          Manual Seed Order
        </button>
      </div>

      {mode === "manual" && (
        <p className="text-xs text-[var(--havoc-text-dim)] mb-5">
          Uses each player&apos;s Seed value from their profile (set on the Players page).
          Unseeded players fall back to registration order.
        </p>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 transition-all"
        >
          Generate Bracket
        </button>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="tournamentId" value={tournamentId} />
          <input type="hidden" name="mode" value={mode} />
          <p className="text-sm text-amber-400 border-l-2 border-amber-400 pl-3">
            Generate the knockout bracket for {activePlayers} players? This cannot be
            undone from here.
          </p>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="flex-1 bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3 hover:brightness-110 disabled:opacity-50 transition-all"
            >
              {pending ? "Generating…" : "Confirm & Generate"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="px-4 text-xs uppercase tracking-widest text-[var(--havoc-text-dim)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {state.error && (
        <p className="text-sm text-[var(--havoc-accent)] mt-4 border-l-2 border-[var(--havoc-accent)] pl-3">
          {state.error}
        </p>
      )}
    </div>
  );
}

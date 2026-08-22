"use client";

import { useActionState } from "react";
import { togglePauseAction } from "@/lib/actions/tournament";

export function PauseToggleButton({
  tournamentId,
  status,
}: {
  tournamentId: string;
  status: string;
}) {
  const [state, formAction, pending] = useActionState(togglePauseAction, {
    error: null,
    warning: null,
    success: false,
  });

  if (status !== "live" && status !== "paused") return null;

  const isPaused = status === "paused";

  return (
    <form action={formAction} className="inline-flex items-center gap-2">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <button
        type="submit"
        disabled={pending}
        className={`text-xs font-bold uppercase tracking-widest px-4 py-2 border transition-colors disabled:opacity-50 ${
          isPaused
            ? "border-emerald-500 text-emerald-400 hover:bg-emerald-500/10"
            : "border-amber-400 text-amber-400 hover:bg-amber-400/10"
        }`}
      >
        {pending ? "…" : isPaused ? "▶ Resume Tournament" : "⏸ Pause Tournament"}
      </button>
      {state.error && (
        <span className="text-xs text-[var(--havoc-accent)]">{state.error}</span>
      )}
    </form>
  );
}

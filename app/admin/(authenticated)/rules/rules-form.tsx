"use client";

import { useActionState } from "react";
import { updateRulesAction } from "@/lib/actions/rules";

const SECTIONS: { key: string; label: string }[] = [
  { key: "eligibility", label: "Eligibility" },
  { key: "matchRules", label: "Match Rules" },
  { key: "matchDuration", label: "Match Duration" },
  { key: "connectionRules", label: "Connection Rules" },
  { key: "disconnectionRules", label: "Disconnection Rules" },
  { key: "lateArrival", label: "Late Arrival" },
  { key: "resultSubmission", label: "Result Submission" },
  { key: "fairPlay", label: "Fair Play" },
  { key: "cheatingPenalties", label: "Cheating & Penalties" },
  { key: "adminDecisions", label: "Admin Decisions" },
];

export function RulesForm({
  tournamentId,
  rules,
}: {
  tournamentId: string;
  rules: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(updateRulesAction, {
    error: null,
    success: false,
  });

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      {SECTIONS.map((s) => (
        <div key={s.key}>
          <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
            {s.label}
          </label>
          <textarea
            name={s.key}
            defaultValue={rules[s.key] ?? ""}
            rows={3}
            className="w-full bg-[var(--havoc-surface)] border border-[var(--havoc-border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--havoc-accent)] transition-colors resize-none"
          />
        </div>
      ))}

      {state.error && (
        <p className="text-sm text-[var(--havoc-accent)] border-l-2 border-[var(--havoc-accent)] pl-3">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-emerald-400 border-l-2 border-emerald-400 pl-3">
          Rules saved.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3 px-8 hover:brightness-110 disabled:opacity-50 transition-all"
      >
        {pending ? "Saving…" : "Save Rules"}
      </button>
    </form>
  );
}

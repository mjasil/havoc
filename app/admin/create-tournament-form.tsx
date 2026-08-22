"use client";

import { useActionState } from "react";
import { createTournamentAction } from "@/lib/actions/tournament";

export function CreateTournamentForm() {
  const [state, formAction, pending] = useActionState(createTournamentAction, {
    error: null,
    warning: null,
    success: false,
  });

  return (
    <form action={formAction} className="havoc-card p-6 space-y-5 border-t-2 border-t-[var(--havoc-accent)]">
      <Field label="Tournament Name" name="name" defaultValue="HAVOC" />
      <Field label="Slug (used in URLs)" name="slug" defaultValue="havoc-s1" />
      <Field
        label="Maximum Players"
        name="maxPlayers"
        type="number"
        defaultValue="32"
        min={2}
      />
      {state.error && (
        <p className="text-sm text-[var(--havoc-accent)] border-l-2 border-[var(--havoc-accent)] pl-3">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 disabled:opacity-50 transition-all"
      >
        {pending ? "Creating…" : "Create Tournament"}
      </button>
      <p className="text-xs text-[var(--havoc-text-dim)] leading-relaxed">
        Starts in DRAFT status. You can open registration and adjust everything
        else from settings afterward.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  min?: number;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        min={min}
        required
        className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
      />
    </div>
  );
}

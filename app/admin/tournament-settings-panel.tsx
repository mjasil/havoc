"use client";

import { useActionState } from "react";
import { updateTournamentSettingsAction } from "@/lib/actions/tournament";
import type { Tables } from "@/lib/supabase/types";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "reg_open", label: "Registration Open" },
  { value: "reg_closed", label: "Registration Closed" },
  { value: "live", label: "Tournament Live" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
];

export function TournamentSettingsPanel({
  tournament,
  approvedPlayers,
}: {
  tournament: Tables<"tournaments">;
  approvedPlayers: number;
}) {
  const [state, formAction, pending] = useActionState(updateTournamentSettingsAction, {
    error: null,
    warning: null,
    success: false,
  });

  return (
    <form action={formAction} className="havoc-card p-6 space-y-5">
      <input type="hidden" name="tournamentId" value={tournament.id} />

      <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)]">
        Tournament Settings
      </h2>

      <Field label="Name" name="name" defaultValue={tournament.name} />
      <Field label="Subtitle" name="subtitle" defaultValue={tournament.subtitle} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Organizer" name="organizerName" defaultValue={tournament.organizer_name} />
        <Field label="Short Tag" name="organizerShort" defaultValue={tournament.organizer_short} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Max Players"
          name="maxPlayers"
          type="number"
          defaultValue={String(tournament.max_players)}
          min={approvedPlayers > 0 ? undefined : 2}
        />
        <div>
          <label
            htmlFor="status"
            className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={tournament.status}
            className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <DateField
          label="Reg Start"
          name="regStart"
          defaultValue={tournament.reg_start}
        />
        <DateField label="Reg End" name="regEnd" defaultValue={tournament.reg_end} />
        <DateField
          label="Tournament Start"
          name="tournamentStart"
          defaultValue={tournament.tournament_start}
        />
      </div>

      {state.error && (
        <p className="text-sm text-[var(--havoc-accent)] border-l-2 border-[var(--havoc-accent)] pl-3">
          {state.error}
        </p>
      )}
      {state.warning && (
        <p className="text-sm text-amber-400 border-l-2 border-amber-400 pl-3 leading-relaxed">
          {state.warning}
        </p>
      )}
      {state.success && !state.warning && (
        <p className="text-sm text-emerald-400 border-l-2 border-emerald-400 pl-3">
          Settings saved.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 disabled:opacity-50 transition-all"
      >
        {pending ? "Saving…" : "Save Settings"}
      </button>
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
        className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
      />
    </div>
  );
}

function DateField({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string | null;
}) {
  const value = defaultValue ? defaultValue.slice(0, 16) : "";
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
        type="datetime-local"
        defaultValue={value}
        className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-2 py-3 text-xs text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
      />
    </div>
  );
}

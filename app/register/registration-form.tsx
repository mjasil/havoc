"use client";

import { useActionState } from "react";
import { submitRegistrationAction } from "@/lib/actions/registration";

export function RegistrationForm() {
  const [state, formAction, pending] = useActionState(submitRegistrationAction, {
    error: null,
    success: false,
  });

  if (state.success) {
    return (
      <div className="havoc-card p-8 text-center border-t-2 border-t-[var(--havoc-accent)]">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Registration Submitted</p>
        <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed">
          The organizer will review your entry. Once approved, you&apos;ll be given a
          Player ID and password to log in and track your matches.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="havoc-card p-6 space-y-5 border-t-2 border-t-[var(--havoc-accent)]"
    >
      <Field label="Full Name" name="fullName" required autoComplete="name" />
      <Field
        label="eFootball Username / Game ID"
        name="efootballId"
        required
        placeholder="e.g. FalconStrike99"
      />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
      </div>
      <div>
        <label
          htmlFor="contactPref"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          Preferred Contact Method
        </label>
        <select
          id="contactPref"
          name="contactPref"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
        >
          <option value="">No preference</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="phone">Phone Call</option>
          <option value="email">Email</option>
        </select>
      </div>
      <div>
        <label
          htmlFor="additionalInfo"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          Additional Info (optional)
        </label>
        <textarea
          id="additionalInfo"
          name="additionalInfo"
          rows={3}
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors resize-none"
        />
      </div>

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
        {pending ? "Submitting…" : "Submit Registration"}
      </button>
      <p className="text-xs text-[var(--havoc-text-dim)] text-center leading-relaxed">
        The organizer reviews every entry. You&apos;ll receive your Player ID and
        password after approval — you can&apos;t choose your own login.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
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
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] placeholder:text-[var(--havoc-text-dim)]/50 focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
      />
    </div>
  );
}

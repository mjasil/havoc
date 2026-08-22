"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { submitRegistrationAction } from "@/lib/actions/registration";

export function RegistrationForm() {
  const [state, formAction, pending] = useActionState(submitRegistrationAction, {
    error: null,
    success: false,
    existingStatus: null,
    playerCode: null,
  });
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    if (!state.playerCode) return;
    navigator.clipboard.writeText(state.playerCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (state.success) {
    return (
      <div className="havoc-card p-8 text-center border-t-2 border-t-[var(--havoc-accent)]">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Registration Submitted</p>
        <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed mb-6">
          The organizer will review your entry. Once approved, log in with the
          Player ID below and the password you just created.
        </p>
        {state.playerCode && (
          <div className="bg-[var(--havoc-bg)] border border-[var(--havoc-border)] p-4 mb-6">
            <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
              Your Player ID
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono font-bold text-lg">{state.playerCode}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs uppercase tracking-widest border border-[var(--havoc-border)] px-3 py-1.5 hover:border-[var(--havoc-text-dim)] transition-colors shrink-0"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}
        <Link
          href="/register/status"
          className="inline-block text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] underline underline-offset-4"
        >
          Check your status later
        </Link>
      </div>
    );
  }

  if (state.existingStatus) {
    return <AlreadyRegisteredNotice status={state.existingStatus} />;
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
      <Field
        label="Create a Password"
        name="password"
        type="password"
        required
        placeholder="At least 8 characters"
        autoComplete="new-password"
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
        The organizer reviews every entry before your login is activated. Your
        Player ID is assigned automatically — save the password you set above.
      </p>
      <p className="text-xs text-center">
        <Link
          href="/register/status"
          className="text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] underline underline-offset-4"
        >
          Already registered? Check your status
        </Link>
      </p>
    </form>
  );
}

function AlreadyRegisteredNotice({
  status,
}: {
  status: "pending" | "approved" | "rejected" | "suspended";
}) {
  if (status === "approved") {
    return (
      <div className="havoc-card p-8 text-center border-t-2 border-t-emerald-500">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Already Approved</p>
        <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed mb-6">
          This eFootball ID is already registered and approved. Use your Player ID
          and password to log in.
        </p>
        <Link
          href="/login"
          className="inline-block bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3 px-8 hover:brightness-110 transition-all text-sm"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="havoc-card p-8 text-center">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Registration Not Approved</p>
        <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed">
          This eFootball ID&apos;s registration wasn&apos;t approved. Contact the
          organizer if you believe this is a mistake.
        </p>
      </div>
    );
  }

  return (
    <div className="havoc-card p-8 text-center border-t-2 border-t-amber-400">
      <p className="text-lg font-black uppercase tracking-wide mb-2">Still Pending</p>
      <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed">
        This eFootball ID is already registered and awaiting organizer review.
        No need to submit again.
      </p>
    </div>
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

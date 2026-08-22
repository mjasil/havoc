"use client";

import { useActionState } from "react";
import Link from "next/link";
import { checkRegistrationStatusAction } from "@/lib/actions/registration";

export function StatusCheckForm() {
  const [state, formAction, pending] = useActionState(checkRegistrationStatusAction, {
    error: null,
    result: null,
  });

  if (state.result) {
    return <ResultCard result={state.result} />;
  }

  return (
    <form action={formAction} className="havoc-card p-6 space-y-5 border-t-2 border-t-[var(--havoc-accent)]">
      <div>
        <label
          htmlFor="efootballId"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          eFootball ID
        </label>
        <input
          id="efootballId"
          name="efootballId"
          required
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
        />
      </div>
      <div>
        <label
          htmlFor="contact"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          Phone or Email used at registration
        </label>
        <input
          id="contact"
          name="contact"
          required
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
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
        {pending ? "Checking…" : "Check Status"}
      </button>
    </form>
  );
}

function ResultCard({
  result,
}: {
  result: { status: string; fullName: string; playerCode: string | null };
}) {
  if (result.status === "approved" && result.playerCode) {
    return (
      <div className="havoc-card p-8 text-center border-t-2 border-t-emerald-500">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Approved!</p>
        <p className="text-sm text-[var(--havoc-text-dim)] mb-4">
          Welcome, {result.fullName}. Your Player ID is:
        </p>
        <p className="font-mono text-2xl font-bold mb-6">{result.playerCode}</p>
        <p className="text-xs text-[var(--havoc-text-dim)] mb-6">
          Use the password given to you by the organizer to log in.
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

  if (result.status === "rejected") {
    return (
      <div className="havoc-card p-8 text-center">
        <p className="text-lg font-black uppercase tracking-wide mb-2">Not Approved</p>
        <p className="text-sm text-[var(--havoc-text-dim)]">
          Contact the organizer if you believe this is a mistake.
        </p>
      </div>
    );
  }

  return (
    <div className="havoc-card p-8 text-center border-t-2 border-t-amber-400">
      <p className="text-lg font-black uppercase tracking-wide mb-2">Still Pending</p>
      <p className="text-sm text-[var(--havoc-text-dim)]">
        Your submission is still awaiting organizer review. Check back soon.
      </p>
    </div>
  );
}

"use client";

import { useActionState } from "react";
import { adminLoginAction } from "@/lib/actions/auth";

const ERROR_MESSAGES: Record<string, string> = {
  not_authorized: "That account isn't authorized as an organizer.",
};

export function AdminLoginPanel({ initialError }: { initialError?: string }) {
  const [state, formAction, pending] = useActionState(adminLoginAction, {
    error: initialError ? ERROR_MESSAGES[initialError] ?? null : null,
  });

  return (
    <form
      action={formAction}
      className="havoc-card p-8 space-y-5 border-t-2 border-t-[var(--havoc-accent)]"
    >
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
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
        {pending ? "Checking…" : "Sign In"}
      </button>
    </form>
  );
}

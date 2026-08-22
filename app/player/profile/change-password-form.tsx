"use client";

import { useActionState } from "react";
import { changeOwnPasswordAction } from "@/lib/actions/auth";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changeOwnPasswordAction, {
    error: null,
    success: false,
  });

  if (state.success) {
    return (
      <p className="text-sm text-emerald-400 border-l-2 border-emerald-400 pl-3">
        Password updated.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
          New Password
        </label>
        <input
          type="password"
          name="newPassword"
          required
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
        />
      </div>
      <div>
        <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
          Confirm Password
        </label>
        <input
          type="password"
          name="confirmPassword"
          required
          autoComplete="new-password"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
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
        className="bg-[var(--havoc-accent)] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 hover:brightness-110 disabled:opacity-50 transition-all"
      >
        {pending ? "Updating…" : "Update Password"}
      </button>
    </form>
  );
}

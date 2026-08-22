"use client";

import { useActionState, useState } from "react";
import { adminLoginAction, playerLoginAction } from "@/lib/actions/auth";

const ERROR_MESSAGES: Record<string, string> = {
  not_authorized: "That account isn't authorized for this area.",
  suspended: "This account has been suspended. Contact the organizer.",
};

export function LoginPanel({
  initialRole,
  initialError,
}: {
  initialRole: "admin" | "player";
  initialError?: string;
}) {
  const [role, setRole] = useState<"admin" | "player">(initialRole);

  const [playerState, playerFormAction, playerPending] = useActionState(
    playerLoginAction,
    { error: initialError ? ERROR_MESSAGES[initialError] ?? null : null }
  );
  const [adminState, adminFormAction, adminPending] = useActionState(
    adminLoginAction,
    { error: null }
  );

  return (
    <div className="havoc-card rounded-none border-t-2 border-t-[var(--havoc-accent)]">
      {/* Role tabs — styled like a bracket seed selector, not generic pill tabs */}
      <div className="grid grid-cols-2 border-b border-[var(--havoc-border)]">
        <button
          type="button"
          onClick={() => setRole("player")}
          className={`py-4 text-sm font-bold tracking-widest uppercase transition-colors ${
            role === "player"
              ? "bg-[var(--havoc-surface-2)] text-[var(--havoc-text)]"
              : "text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
          }`}
        >
          Player
        </button>
        <button
          type="button"
          onClick={() => setRole("admin")}
          className={`py-4 text-sm font-bold tracking-widest uppercase transition-colors border-l border-[var(--havoc-border)] ${
            role === "admin"
              ? "bg-[var(--havoc-surface-2)] text-[var(--havoc-text)]"
              : "text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
          }`}
        >
          Organizer
        </button>
      </div>

      <div className="p-8">
        {role === "player" ? (
          <form action={playerFormAction} className="space-y-5" key="player">
            <Field
              label="Player ID"
              name="playerCode"
              placeholder="HAV-1024"
              autoComplete="username"
            />
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {playerState.error && <ErrorText>{playerState.error}</ErrorText>}
            <SubmitButton pending={playerPending}>Enter HAVOC</SubmitButton>
            <p className="text-xs text-[var(--havoc-text-dim)] text-center leading-relaxed">
              Your Player ID and password were issued by the organizer after
              your registration was approved.
            </p>
          </form>
        ) : (
          <form action={adminFormAction} className="space-y-5" key="admin">
            <Field
              label="Email"
              name="email"
              type="email"
              placeholder="admin@example.com"
              autoComplete="username"
            />
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {adminState.error && <ErrorText>{adminState.error}</ErrorText>}
            <SubmitButton pending={adminPending}>Sign In</SubmitButton>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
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
        required
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-3 text-[var(--havoc-text)] placeholder:text-[var(--havoc-text-dim)]/50 focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
      />
    </div>
  );
}

function ErrorText({ children }: { children: string }) {
  return (
    <p
      role="alert"
      className="text-sm text-[var(--havoc-accent)] border-l-2 border-[var(--havoc-accent)] pl-3"
    >
      {children}
    </p>
  );
}

function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 active:brightness-95 disabled:opacity-50 transition-all"
    >
      {pending ? "Checking…" : children}
    </button>
  );
}

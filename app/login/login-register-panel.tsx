"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { playerLoginAction } from "@/lib/actions/auth";
import { submitRegistrationAction } from "@/lib/actions/registration";

const ERROR_MESSAGES: Record<string, string> = {
  not_authorized: "That account isn't authorized for this area.",
  suspended: "This account has been suspended. Contact the organizer.",
};

export function LoginRegisterPanel({
  initialMode,
  initialError,
  registrationOpen,
}: {
  initialMode: "login" | "register";
  initialError?: string;
  registrationOpen: boolean;
}) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  const [loginState, loginFormAction, loginPending] = useActionState(playerLoginAction, {
    error: initialError ? ERROR_MESSAGES[initialError] ?? null : null,
  });

  return (
    <div className="havoc-card rounded-none border-t-2 border-t-[var(--havoc-accent)]">
      <div className="grid grid-cols-2 border-b border-[var(--havoc-border)]">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`py-4 text-sm font-bold tracking-widest uppercase transition-colors ${
            mode === "login"
              ? "bg-[var(--havoc-surface-2)] text-[var(--havoc-text)]"
              : "text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`py-4 text-sm font-bold tracking-widest uppercase transition-colors border-l border-[var(--havoc-border)] ${
            mode === "register"
              ? "bg-[var(--havoc-surface-2)] text-[var(--havoc-text)]"
              : "text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)]"
          }`}
        >
          Register
        </button>
      </div>

      <div className="p-8">
        {mode === "login" ? (
          <form action={loginFormAction} className="space-y-5">
            <Field
              label="Player ID, eFootball ID, or Email"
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
            {loginState.error && <ErrorText>{loginState.error}</ErrorText>}
            <SubmitButton pending={loginPending}>Enter HAVOC</SubmitButton>
          </form>
        ) : registrationOpen ? (
          <RegisterForm />
        ) : (
          <p className="text-sm text-[var(--havoc-text-dim)] text-center py-4">
            Registration is not currently open.
          </p>
        )}
      </div>
    </div>
  );
}

function RegisterForm() {
  const [state, formAction, pending] = useActionState(submitRegistrationAction, {
    error: null,
    success: false,
    existingStatus: null,
    playerCode: null,
  });

  if (state.success) {
    return (
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-wide mb-2">Registration Submitted</p>
        <p className="text-xs text-[var(--havoc-text-dim)] leading-relaxed mb-4">
          The organizer will review your entry. Once approved, log in with the
          Player ID below and the password you just created.
        </p>
        {state.playerCode && (
          <div className="bg-[var(--havoc-bg)] border border-[var(--havoc-border)] p-3">
            <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
              Your Player ID
            </p>
            <p className="font-mono font-bold">{state.playerCode}</p>
          </div>
        )}
      </div>
    );
  }

  if (state.existingStatus === "approved") {
    return (
      <p className="text-sm text-center text-[var(--havoc-text-dim)]">
        Already registered and approved — switch to the Login tab.
      </p>
    );
  }
  if (state.existingStatus === "pending") {
    return (
      <p className="text-sm text-center text-[var(--havoc-text-dim)]">
        You&apos;ve already registered. Still awaiting organizer review.
      </p>
    );
  }
  if (state.existingStatus === "rejected") {
    return (
      <p className="text-sm text-center text-[var(--havoc-text-dim)]">
        This eFootball ID&apos;s registration wasn&apos;t approved. Contact the organizer.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Full Name" name="fullName" required autoComplete="name" />
      <Field
        label="eFootball ID"
        name="efootballId"
        required
        placeholder="e.g. FalconStrike99"
      />
      <Field
        label="Create Password"
        name="password"
        type="password"
        required
        placeholder="At least 8 characters"
        autoComplete="new-password"
      />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
      </div>
      {state.error && <ErrorText>{state.error}</ErrorText>}
      <SubmitButton pending={pending}>Submit Registration</SubmitButton>
      <p className="text-[10px] text-[var(--havoc-text-dim)] text-center leading-relaxed">
        Provide at least a phone or email. Your login activates once approved.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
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
        required={required ?? true}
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

function SubmitButton({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-[var(--havoc-accent)] text-white font-bold tracking-widest uppercase py-3.5 hover:brightness-110 active:brightness-95 disabled:opacity-50 transition-all"
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}

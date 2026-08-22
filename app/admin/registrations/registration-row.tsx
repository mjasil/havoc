"use client";

import { useActionState, useState } from "react";
import {
  approveRegistrationAction,
  rejectRegistrationAction,
} from "@/lib/actions/registration-review";
import type { Tables } from "@/lib/supabase/types";

const EMPTY_APPROVE_STATE = { error: null, success: false, approvedPlayerCode: null };
const EMPTY_REJECT_STATE = { error: null, success: false };

export function RegistrationRow({
  registration,
}: {
  registration: Tables<"registrations">;
}) {
  const [approveState, approveAction, approvePending] = useActionState(
    approveRegistrationAction,
    EMPTY_APPROVE_STATE
  );
  const [rejectState, rejectAction, rejectPending] = useActionState(
    rejectRegistrationAction,
    EMPTY_REJECT_STATE
  );
  const [confirmingReject, setConfirmingReject] = useState(false);

  if (approveState.success) {
    return (
      <div className="havoc-card p-5 border-t-2 border-t-emerald-500">
        <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-2">
          Approved
        </p>
        <p className="text-sm">
          {registration.full_name} —{" "}
          <span className="font-mono font-bold">{approveState.approvedPlayerCode}</span>
        </p>
        <p className="text-xs text-[var(--havoc-text-dim)] mt-1">
          They can log in now with the password they set at registration.
        </p>
      </div>
    );
  }

  if (registration.status === "rejected" || rejectState.success) {
    return (
      <div className="havoc-card p-5 opacity-60">
        <p className="font-medium">{registration.full_name}</p>
        <p className="text-xs text-[var(--havoc-text-dim)]">
          {registration.efootball_id} — Rejected
        </p>
      </div>
    );
  }

  if (registration.status === "approved") {
    return (
      <div className="havoc-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{registration.full_name}</p>
            <p className="text-xs text-[var(--havoc-text-dim)]">
              {registration.efootball_id}
              {registration.player_code && (
                <span className="font-mono"> · {registration.player_code}</span>
              )}
            </p>
          </div>
          <span className="text-xs uppercase tracking-widest text-emerald-400">Approved</span>
        </div>
      </div>
    );
  }

  return (
    <div className="havoc-card p-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="font-medium">{registration.full_name}</p>
          <p className="text-xs text-[var(--havoc-text-dim)]">
            {registration.efootball_id}
            {registration.player_code && (
              <span className="font-mono"> · will be {registration.player_code}</span>
            )}
          </p>
          <p className="text-xs text-[var(--havoc-text-dim)] mt-1">
            {registration.phone && <span>{registration.phone} </span>}
            {registration.email && <span>· {registration.email}</span>}
          </p>
          {registration.additional_info && (
            <p className="text-xs text-[var(--havoc-text-dim)] mt-2 max-w-md">
              {registration.additional_info}
            </p>
          )}
        </div>

        <div className="flex gap-2 shrink-0">
          <form action={approveAction}>
            <input type="hidden" name="registrationId" value={registration.id} />
            <button
              type="submit"
              disabled={approvePending}
              className="bg-[var(--havoc-accent)] text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 hover:brightness-110 disabled:opacity-50 transition-all"
            >
              {approvePending ? "Approving…" : "Approve"}
            </button>
          </form>

          {!confirmingReject ? (
            <button
              type="button"
              onClick={() => setConfirmingReject(true)}
              className="border border-[var(--havoc-border)] text-xs font-bold uppercase tracking-widest px-4 py-2.5 hover:border-[var(--havoc-text-dim)] transition-all"
            >
              Reject
            </button>
          ) : (
            <form action={rejectAction} className="flex gap-2">
              <input type="hidden" name="registrationId" value={registration.id} />
              <button
                type="submit"
                disabled={rejectPending}
                className="border border-[var(--havoc-accent)] text-[var(--havoc-accent)] text-xs font-bold uppercase tracking-widest px-4 py-2.5 hover:bg-[var(--havoc-accent)]/10 disabled:opacity-50 transition-all"
              >
                {rejectPending ? "…" : "Confirm"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReject(false)}
                className="text-xs uppercase tracking-widest px-3 text-[var(--havoc-text-dim)]"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>

      {approveState.error && (
        <p className="text-xs text-[var(--havoc-accent)] mt-3 border-l-2 border-[var(--havoc-accent)] pl-2">
          {approveState.error}
        </p>
      )}
      {rejectState.error && (
        <p className="text-xs text-[var(--havoc-accent)] mt-3 border-l-2 border-[var(--havoc-accent)] pl-2">
          {rejectState.error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useActionState, useState } from "react";
import {
  suspendPlayerAction,
  resetPlayerPasswordAction,
  deletePlayerAction,
} from "@/lib/actions/player-management";

export function PlayerActionsPanel({
  playerId,
  status,
}: {
  playerId: string;
  status: string;
}) {
  const [suspendState, suspendAction, suspendPending] = useActionState(suspendPlayerAction, {
    error: null,
    success: false,
  });
  const [resetState, resetAction, resetPending] = useActionState(resetPlayerPasswordAction, {
    error: null,
    success: false,
    newPassword: null,
  });
  const [deleteState, deleteAction, deletePending] = useActionState(deletePlayerAction, {
    error: null,
    success: false,
  });
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isSuspended = status === "suspended";

  return (
    <div className="havoc-card p-6 h-fit space-y-4">
      <h2 className="text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)]">
        Admin Actions
      </h2>

      <form action={suspendAction}>
        <input type="hidden" name="playerId" value={playerId} />
        <button
          type="submit"
          disabled={suspendPending}
          className="w-full border border-[var(--havoc-border)] text-xs font-bold uppercase tracking-widest py-3 hover:border-[var(--havoc-text-dim)] disabled:opacity-50 transition-all"
        >
          {suspendPending ? "…" : isSuspended ? "Unsuspend Player" : "Suspend Player"}
        </button>
      </form>

      {!resetState.newPassword ? (
        <form action={resetAction}>
          <input type="hidden" name="playerId" value={playerId} />
          <button
            type="submit"
            disabled={resetPending}
            className="w-full border border-[var(--havoc-border)] text-xs font-bold uppercase tracking-widest py-3 hover:border-[var(--havoc-text-dim)] disabled:opacity-50 transition-all"
          >
            {resetPending ? "…" : "Reset Password"}
          </button>
        </form>
      ) : (
        <div className="bg-[var(--havoc-bg)] border border-emerald-500 p-3">
          <p className="text-[10px] uppercase tracking-widest text-emerald-400 mb-1">
            New Password (shown once)
          </p>
          <p className="font-mono font-bold">{resetState.newPassword}</p>
        </div>
      )}

      <div className="pt-4 border-t border-[var(--havoc-border)]">
        {!confirmingDelete ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="w-full border border-[var(--havoc-accent)] text-[var(--havoc-accent)] text-xs font-bold uppercase tracking-widest py-3 hover:bg-[var(--havoc-accent)]/10 transition-all"
          >
            Delete Player
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-[var(--havoc-text-dim)]">
              This removes the player and their login permanently. This can&apos;t be undone.
            </p>
            <form action={deleteAction} className="flex gap-2">
              <input type="hidden" name="playerId" value={playerId} />
              <button
                type="submit"
                disabled={deletePending}
                className="flex-1 bg-[var(--havoc-accent)] text-white text-xs font-bold uppercase tracking-widest py-3 hover:brightness-110 disabled:opacity-50 transition-all"
              >
                {deletePending ? "…" : "Confirm Delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="text-xs uppercase tracking-widest px-3 text-[var(--havoc-text-dim)]"
              >
                Cancel
              </button>
            </form>
          </div>
        )}
      </div>

      {suspendState.error && <ErrorText>{suspendState.error}</ErrorText>}
      {resetState.error && <ErrorText>{resetState.error}</ErrorText>}
      {deleteState.error && <ErrorText>{deleteState.error}</ErrorText>}
    </div>
  );
}

function ErrorText({ children }: { children: string }) {
  return (
    <p className="text-xs text-[var(--havoc-accent)] border-l-2 border-[var(--havoc-accent)] pl-2">
      {children}
    </p>
  );
}

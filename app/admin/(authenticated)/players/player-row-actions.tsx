"use client";

import { useActionState, useState } from "react";
import { suspendPlayerAction, deletePlayerAction } from "@/lib/actions/player-management";

const EMPTY_STATE = { error: null, success: false };

export function PlayerRowActions({
  playerId,
  status,
}: {
  playerId: string;
  status: string;
}) {
  const [suspendState, suspendAction, suspendPending] = useActionState(
    suspendPlayerAction,
    EMPTY_STATE
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deletePlayerAction,
    EMPTY_STATE
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (deleteState.success) {
    return <span className="text-xs text-[var(--havoc-text-dim)]">Deleted</span>;
  }

  const isSuspended = status === "suspended";

  return (
    <div className="flex items-center justify-end gap-2">
      <form action={suspendAction}>
        <input type="hidden" name="playerId" value={playerId} />
        <button
          type="submit"
          disabled={suspendPending}
          className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 border transition-colors disabled:opacity-50 ${
            isSuspended
              ? "border-emerald-500 text-emerald-400 hover:bg-emerald-500/10"
              : "border-[var(--havoc-border)] text-[var(--havoc-text-dim)] hover:border-amber-400 hover:text-amber-400"
          }`}
        >
          {suspendPending ? "…" : isSuspended ? "Unsuspend" : "Suspend"}
        </button>
      </form>

      {!confirmingDelete ? (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 border border-[var(--havoc-border)] text-[var(--havoc-text-dim)] hover:border-[var(--havoc-accent)] hover:text-[var(--havoc-accent)] transition-colors"
        >
          Delete
        </button>
      ) : (
        <form action={deleteAction} className="flex items-center gap-1">
          <input type="hidden" name="playerId" value={playerId} />
          <button
            type="submit"
            disabled={deletePending}
            className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 bg-[var(--havoc-accent)] text-white hover:brightness-110 disabled:opacity-50 transition-all"
          >
            {deletePending ? "…" : "Confirm"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="text-[10px] uppercase tracking-widest px-1.5 text-[var(--havoc-text-dim)]"
          >
            ✕
          </button>
        </form>
      )}

      {(suspendState.error || deleteState.error) && (
        <span className="text-[10px] text-[var(--havoc-accent)] max-w-[120px]">
          {suspendState.error || deleteState.error}
        </span>
      )}
    </div>
  );
}

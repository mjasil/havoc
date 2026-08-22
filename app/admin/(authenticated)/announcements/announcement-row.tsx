"use client";

import { useActionState } from "react";
import { deleteAnnouncementAction } from "@/lib/actions/announcements";
import type { Tables } from "@/lib/supabase/types";

export function AnnouncementRow({ announcement }: { announcement: Tables<"announcements"> }) {
  const [state, formAction, pending] = useActionState(deleteAnnouncementAction, {
    error: null,
    success: false,
  });

  if (state.success) return null;

  return (
    <div className="havoc-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-sm">{announcement.title}</p>
          <p className="text-sm text-[var(--havoc-text-dim)] mt-1">{announcement.body}</p>
          <p className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mt-2">
            {announcement.visibility === "public" ? "Public" : "Players only"} ·{" "}
            {new Date(announcement.created_at).toLocaleDateString()}
          </p>
        </div>
        <form action={formAction}>
          <input type="hidden" name="announcementId" value={announcement.id} />
          <button
            type="submit"
            disabled={pending}
            className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-accent)] transition-colors shrink-0"
          >
            {pending ? "…" : "Delete"}
          </button>
        </form>
      </div>
      {state.error && <p className="text-xs text-[var(--havoc-accent)] mt-2">{state.error}</p>}
    </div>
  );
}

"use client";

import { useActionState } from "react";
import { createAnnouncementAction } from "@/lib/actions/announcements";

export function AnnouncementForm({ tournamentId }: { tournamentId: string }) {
  const [state, formAction, pending] = useActionState(createAnnouncementAction, {
    error: null,
    success: false,
  });

  return (
    <form action={formAction} className="havoc-card p-5 space-y-4">
      <input type="hidden" name="tournamentId" value={tournamentId} />
      <div>
        <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
          Title
        </label>
        <input
          name="title"
          required
          placeholder="e.g. Round of 16 Started"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--havoc-accent)] transition-colors"
        />
      </div>
      <div>
        <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
          Message
        </label>
        <textarea
          name="body"
          required
          rows={3}
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--havoc-accent)] transition-colors resize-none"
        />
      </div>
      <div>
        <label className="block text-xs font-bold tracking-widest uppercase text-[var(--havoc-text-dim)] mb-2">
          Visibility
        </label>
        <select
          name="visibility"
          defaultValue="public"
          className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-4 py-2.5 text-sm"
        >
          <option value="public">Public (homepage)</option>
          <option value="players">Players only</option>
        </select>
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
        {pending ? "Posting…" : "Post Announcement"}
      </button>
    </form>
  );
}

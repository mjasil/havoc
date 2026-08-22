"use client";

import { useActionState, useState } from "react";
import {
  markMatchLiveAction,
  enterMatchResultAction,
  setMatchStatusAction,
  updateLiveScoreAction,
  scheduleMatchAction,
} from "@/lib/actions/matches";

type MatchWithPlayers = {
  id: string;
  round_number: number;
  status: string;
  score1: number | null;
  score2: number | null;
  live_score1: number | null;
  live_score2: number | null;
  winner_id: string | null;
  scheduled_at: string | null;
  player1_id: string | null;
  player2_id: string | null;
  player1: { id: string; display_name: string; player_code: string } | null;
  player2: { id: string; display_name: string; player_code: string } | null;
};

const EMPTY_STATE = { error: null, success: false };

export function MatchRow({ match }: { match: MatchWithPlayers }) {
  const [liveState, liveAction, livePending] = useActionState(markMatchLiveAction, EMPTY_STATE);
  const [resultState, resultAction, resultPending] = useActionState(
    enterMatchResultAction,
    EMPTY_STATE
  );
  const [statusState, statusAction, statusPending] = useActionState(
    setMatchStatusAction,
    EMPTY_STATE
  );
  const [liveScoreState, liveScoreAction, liveScorePending] = useActionState(
    updateLiveScoreAction,
    EMPTY_STATE
  );
  const [scheduleState, scheduleAction, schedulePending] = useActionState(
    scheduleMatchAction,
    EMPTY_STATE
  );
  const [entering, setEntering] = useState(false);
  const [score1, setScore1] = useState("");
  const [score2, setScore2] = useState("");
  const [resolution, setResolution] = useState<"regular" | "extra_time" | "penalties">(
    "regular"
  );
  const [tieWinner, setTieWinner] = useState("");

  const isTied = score1 !== "" && score2 !== "" && Number(score1) === Number(score2);

  if (match.status === "completed" || resultState.success) {
    return (
      <div className="havoc-card p-4 opacity-75">
        <div className="flex items-center justify-between text-sm">
          <span>
            {match.player1?.display_name} {match.score1} — {match.score2}{" "}
            {match.player2?.display_name}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-emerald-400">
            Completed
          </span>
        </div>
      </div>
    );
  }

  if (match.status === "cancelled" || match.status === "postponed" || statusState.success) {
    return (
      <div className="havoc-card p-4 opacity-60">
        <div className="flex items-center justify-between text-sm">
          <span>
            {match.player1?.display_name} vs {match.player2?.display_name}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-amber-400">
            {match.status}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="havoc-card p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)]">
          Round {match.round_number}
        </span>
        <span
          className={`text-[10px] uppercase tracking-widest ${
            match.status === "live" ? "text-[var(--havoc-accent)]" : "text-[var(--havoc-text-dim)]"
          }`}
        >
          {match.status === "live" ? "🔴 Live" : "Upcoming"}
        </span>
      </div>

      <p className="text-sm font-medium mb-1">
        {match.player1?.display_name} vs {match.player2?.display_name}
      </p>

      {match.status === "upcoming" && (
        <form action={scheduleAction} className="flex items-center gap-2 mb-3">
          <input type="hidden" name="matchId" value={match.id} />
          <input
            type="datetime-local"
            name="scheduledAt"
            defaultValue={match.scheduled_at ? match.scheduled_at.slice(0, 16) : ""}
            className="bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-2 py-1.5 text-xs text-[var(--havoc-text-dim)] focus:outline-none focus:border-[var(--havoc-accent)]"
          />
          <button
            type="submit"
            disabled={schedulePending}
            className="text-[10px] font-bold uppercase tracking-widest px-2 py-1.5 border border-[var(--havoc-border)] hover:border-[var(--havoc-accent)] disabled:opacity-50"
          >
            {schedulePending ? "…" : "Set Time"}
          </button>
        </form>
      )}
      {match.status !== "upcoming" && match.scheduled_at && (
        <p className="text-xs text-[var(--havoc-text-dim)] mb-3">
          {new Date(match.scheduled_at).toLocaleString()}
        </p>
      )}
      {scheduleState.error && (
        <p className="text-xs text-[var(--havoc-accent)] mb-2">{scheduleState.error}</p>
      )}

      {match.status === "live" && (
        <form
          action={liveScoreAction}
          className="flex items-center gap-2 mb-3 bg-[var(--havoc-bg)] border border-[var(--havoc-accent)]/40 p-2"
        >
          <input type="hidden" name="matchId" value={match.id} />
          <input
            type="number"
            name="liveScore1"
            min={0}
            defaultValue={match.live_score1 ?? 0}
            className="w-14 bg-transparent text-center text-sm border border-[var(--havoc-border)] py-1"
          />
          <span className="text-xs text-[var(--havoc-text-dim)]">Live Score</span>
          <input
            type="number"
            name="liveScore2"
            min={0}
            defaultValue={match.live_score2 ?? 0}
            className="w-14 bg-transparent text-center text-sm border border-[var(--havoc-border)] py-1"
          />
          <button
            type="submit"
            disabled={liveScorePending}
            className="ml-auto text-[10px] font-bold uppercase tracking-widest px-2 py-1 border border-[var(--havoc-border)] hover:border-[var(--havoc-accent)] disabled:opacity-50"
          >
            {liveScorePending ? "…" : "Update"}
          </button>
        </form>
      )}
      {liveScoreState.error && (
        <p className="text-xs text-[var(--havoc-accent)] mb-2">{liveScoreState.error}</p>
      )}

      {!entering ? (
        <div className="flex gap-2 flex-wrap">
          {match.status === "upcoming" && (
            <form action={liveAction}>
              <input type="hidden" name="matchId" value={match.id} />
              <button
                type="submit"
                disabled={livePending}
                className="text-xs font-bold uppercase tracking-widest px-3 py-2 border border-[var(--havoc-border)] hover:border-[var(--havoc-accent)] hover:text-[var(--havoc-accent)] transition-colors disabled:opacity-50"
              >
                {livePending ? "…" : "Mark Live"}
              </button>
            </form>
          )}
          <button
            type="button"
            onClick={() => setEntering(true)}
            className="text-xs font-bold uppercase tracking-widest px-3 py-2 bg-[var(--havoc-accent)] text-white hover:brightness-110 transition-all"
          >
            Enter Result
          </button>
          <form action={statusAction}>
            <input type="hidden" name="matchId" value={match.id} />
            <input type="hidden" name="status" value="postponed" />
            <button
              type="submit"
              disabled={statusPending}
              className="text-xs font-bold uppercase tracking-widest px-3 py-2 border border-[var(--havoc-border)] text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] transition-colors disabled:opacity-50"
            >
              Postpone
            </button>
          </form>
        </div>
      ) : (
        <form action={resultAction} className="space-y-3">
          <input type="hidden" name="matchId" value={match.id} />
          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
                {match.player1?.display_name}
              </label>
              <input
                type="number"
                name="score1"
                min={0}
                required
                value={score1}
                onChange={(e) => setScore1(e.target.value)}
                className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--havoc-accent)]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)] mb-1">
                {match.player2?.display_name}
              </label>
              <input
                type="number"
                name="score2"
                min={0}
                required
                value={score2}
                onChange={(e) => setScore2(e.target.value)}
                className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-3 py-2 text-sm focus:outline-none focus:border-[var(--havoc-accent)]"
              />
            </div>
          </div>

          {isTied && (
            <div className="space-y-2 border-t border-[var(--havoc-border)] pt-3">
              <p className="text-xs text-amber-400">
                Scores tied — pick a resolution and winner.
              </p>
              <select
                name="resolution"
                value={resolution}
                onChange={(e) => setResolution(e.target.value as typeof resolution)}
                className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-3 py-2 text-sm"
              >
                <option value="extra_time">Extra Time</option>
                <option value="penalties">Penalties</option>
              </select>
              <select
                name="winnerId"
                value={tieWinner}
                onChange={(e) => setTieWinner(e.target.value)}
                required
                className="w-full bg-[var(--havoc-bg)] border border-[var(--havoc-border)] px-3 py-2 text-sm"
              >
                <option value="">Winner…</option>
                <option value={match.player1_id ?? ""}>{match.player1?.display_name}</option>
                <option value={match.player2_id ?? ""}>{match.player2?.display_name}</option>
              </select>
            </div>
          )}
          {!isTied && <input type="hidden" name="resolution" value="regular" />}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={resultPending}
              className="flex-1 bg-[var(--havoc-accent)] text-white text-xs font-bold uppercase tracking-widest py-2.5 hover:brightness-110 disabled:opacity-50 transition-all"
            >
              {resultPending ? "Saving…" : "Save Result"}
            </button>
            <button
              type="button"
              onClick={() => setEntering(false)}
              className="text-xs uppercase tracking-widest px-3 text-[var(--havoc-text-dim)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {(liveState.error || resultState.error || statusState.error) && (
        <p className="text-xs text-[var(--havoc-accent)] mt-3 border-l-2 border-[var(--havoc-accent)] pl-2">
          {liveState.error || resultState.error || statusState.error}
        </p>
      )}
    </div>
  );
}

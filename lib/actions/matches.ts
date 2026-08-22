"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { enterMatchResult } from "@/lib/matches/enter-result";

export type MatchActionState = { error: string | null; success: boolean };
const EMPTY_STATE: MatchActionState = { error: null, success: false };

export async function markMatchLiveAction(
  _prevState: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  const { admin } = await requireAdmin();
  const matchId = String(formData.get("matchId") ?? "");
  if (!matchId) return { ...EMPTY_STATE, error: "Missing match id." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .update({ status: "live", updated_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("status", "upcoming");

  if (error) return { ...EMPTY_STATE, error: "Could not mark match live." };

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "mark_match_live",
    entity_type: "match",
    entity_id: matchId,
  });

  revalidatePath("/admin/matches");
  revalidatePath("/");
  return { error: null, success: true };
}

export async function enterMatchResultAction(
  _prevState: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  const { admin } = await requireAdmin();
  const matchId = String(formData.get("matchId") ?? "");
  const score1 = Number(formData.get("score1"));
  const score2 = Number(formData.get("score2"));
  const resolution = String(formData.get("resolution") ?? "regular") as
    | "regular"
    | "extra_time"
    | "penalties";
  const winnerId = String(formData.get("winnerId") ?? "") || undefined;

  if (!matchId || Number.isNaN(score1) || Number.isNaN(score2)) {
    return { ...EMPTY_STATE, error: "Enter valid scores for both players." };
  }

  const { data: before } = await (await createClient())
    .from("matches")
    .select("score1, score2, status, winner_id")
    .eq("id", matchId)
    .single();

  const result = await enterMatchResult({ matchId, score1, score2, resolution, winnerId });

  if (!result.ok) {
    return { ...EMPTY_STATE, error: result.error };
  }

  const supabase = await createClient();
  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "enter_match_result",
    entity_type: "match",
    entity_id: matchId,
    old_value: before,
    new_value: { score1, score2, resolution, winner_id: result.winnerId },
  });

  revalidatePath("/admin/matches");
  revalidatePath("/admin/bracket");
  revalidatePath("/admin/players");
  revalidatePath("/admin");
  revalidatePath("/");

  return { error: null, success: true };
}

export async function setMatchStatusAction(
  _prevState: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  const { admin } = await requireAdmin();
  const matchId = String(formData.get("matchId") ?? "");
  const status = String(formData.get("status") ?? "") as "cancelled" | "postponed";

  if (!matchId || (status !== "cancelled" && status !== "postponed")) {
    return { ...EMPTY_STATE, error: "Invalid request." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", matchId)
    .in("status", ["upcoming", "live"]);

  if (error) return { ...EMPTY_STATE, error: "Could not update match status." };

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: `set_match_${status}`,
    entity_type: "match",
    entity_id: matchId,
  });

  revalidatePath("/admin/matches");
  return { error: null, success: true };
}

export async function updateLiveScoreAction(
  _prevState: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  await requireAdmin();
  const matchId = String(formData.get("matchId") ?? "");
  const liveScore1 = Number(formData.get("liveScore1"));
  const liveScore2 = Number(formData.get("liveScore2"));

  if (!matchId || Number.isNaN(liveScore1) || Number.isNaN(liveScore2)) {
    return { ...EMPTY_STATE, error: "Enter valid live scores." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .update({ live_score1: liveScore1, live_score2: liveScore2 })
    .eq("id", matchId)
    .eq("status", "live");

  if (error) return { ...EMPTY_STATE, error: "Could not update live score." };

  revalidatePath("/live");
  revalidatePath("/admin/matches");
  return { error: null, success: true };
}

export async function scheduleMatchAction(
  _prevState: MatchActionState,
  formData: FormData
): Promise<MatchActionState> {
  const { admin } = await requireAdmin();
  const matchId = String(formData.get("matchId") ?? "");
  const scheduledAt = String(formData.get("scheduledAt") ?? "");

  if (!matchId) return { ...EMPTY_STATE, error: "Missing match id." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("matches")
    .update({ scheduled_at: scheduledAt || null, updated_at: new Date().toISOString() })
    .eq("id", matchId);

  if (error) return { ...EMPTY_STATE, error: "Could not save the schedule." };

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "schedule_match",
    entity_type: "match",
    entity_id: matchId,
    new_value: { scheduled_at: scheduledAt || null },
  });

  revalidatePath("/admin/matches");
  revalidatePath("/player/dashboard");
  revalidatePath("/");
  return { error: null, success: true };
}

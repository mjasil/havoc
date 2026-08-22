"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";

export type RulesActionState = { error: string | null; success: boolean };
const EMPTY_STATE: RulesActionState = { error: null, success: false };

const RULE_SECTIONS = [
  "eligibility",
  "matchRules",
  "matchDuration",
  "connectionRules",
  "disconnectionRules",
  "lateArrival",
  "resultSubmission",
  "fairPlay",
  "cheatingPenalties",
  "adminDecisions",
] as const;

export async function updateRulesAction(
  _prevState: RulesActionState,
  formData: FormData
): Promise<RulesActionState> {
  const { admin } = await requireAdmin();
  const tournamentId = String(formData.get("tournamentId") ?? "");
  if (!tournamentId) return { ...EMPTY_STATE, error: "Missing tournament id." };

  const rules: Record<string, string> = {};
  for (const key of RULE_SECTIONS) {
    rules[key] = String(formData.get(key) ?? "").trim();
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("tournaments")
    .update({ rules, updated_at: new Date().toISOString() })
    .eq("id", tournamentId);

  if (error) return { ...EMPTY_STATE, error: "Could not save rules." };

  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "update_rules",
    entity_type: "tournament",
    entity_id: tournamentId,
  });

  revalidatePath("/admin/rules");
  revalidatePath("/rules");
  return { error: null, success: true };
}

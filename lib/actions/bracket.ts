"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { generateBracket } from "@/lib/bracket/generate";

export type BracketActionState = {
  error: string | null;
  success: boolean;
  summary: { playerCount: number; bracketSize: number; byeCount: number } | null;
};

const EMPTY_STATE: BracketActionState = { error: null, success: false, summary: null };

export async function generateBracketAction(
  _prevState: BracketActionState,
  formData: FormData
): Promise<BracketActionState> {
  const { admin } = await requireAdmin();
  const tournamentId = String(formData.get("tournamentId") ?? "");
  const mode = String(formData.get("mode") ?? "random") as "random" | "manual";

  if (!tournamentId) {
    return { ...EMPTY_STATE, error: "Missing tournament id." };
  }

  const result = await generateBracket({ tournamentId, mode });

  if (!result.ok) {
    return { ...EMPTY_STATE, error: result.error };
  }

  const supabase = await createClient();
  await supabase.from("audit_logs").insert({
    admin_id: admin.id,
    action: "generate_bracket",
    entity_type: "tournament",
    entity_id: tournamentId,
    new_value: {
      mode,
      player_count: result.playerCount,
      bracket_size: result.bracketSize,
      bye_count: result.byeCount,
    },
  });

  revalidatePath("/admin/bracket");
  revalidatePath("/admin");
  revalidatePath("/");

  return {
    error: null,
    success: true,
    summary: {
      playerCount: result.playerCount,
      bracketSize: result.bracketSize,
      byeCount: result.byeCount,
    },
  };
}

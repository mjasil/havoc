"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";

export type AnnouncementActionState = { error: string | null; success: boolean };
const EMPTY_STATE: AnnouncementActionState = { error: null, success: false };

export async function createAnnouncementAction(
  _prevState: AnnouncementActionState,
  formData: FormData
): Promise<AnnouncementActionState> {
  const { admin } = await requireAdmin();
  const tournamentId = String(formData.get("tournamentId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const visibility = String(formData.get("visibility") ?? "public") as "public" | "players";

  if (!tournamentId || !title || !body) {
    return { ...EMPTY_STATE, error: "Title and message are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("announcements").insert({
    tournament_id: tournamentId,
    title,
    body,
    visibility,
    created_by: admin.id,
  });

  if (error) return { ...EMPTY_STATE, error: "Could not post announcement." };

  revalidatePath("/admin/announcements");
  revalidatePath("/");
  revalidatePath("/player/dashboard");
  return { error: null, success: true };
}

export async function deleteAnnouncementAction(
  _prevState: AnnouncementActionState,
  formData: FormData
): Promise<AnnouncementActionState> {
  await requireAdmin();
  const id = String(formData.get("announcementId") ?? "");
  if (!id) return { ...EMPTY_STATE, error: "Missing announcement id." };

  const supabase = await createClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return { ...EMPTY_STATE, error: "Could not delete announcement." };

  revalidatePath("/admin/announcements");
  revalidatePath("/");
  return { error: null, success: true };
}

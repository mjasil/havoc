import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Call at the top of every player Server Component / Server Action.
 * Redirects to /login if there's no session or the session isn't linked
 * to a `players` row. Also blocks suspended players from the dashboard.
 */
export async function requirePlayer() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?role=player");
  }

  const { data: player } = await supabase
    .from("players")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!player) {
    redirect("/login?role=player&error=not_authorized");
  }

  if (player.status === "suspended") {
    redirect("/login?role=player&error=suspended");
  }

  return { user, player };
}

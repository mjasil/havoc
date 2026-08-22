import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Call at the top of every admin Server Component / Server Action.
 * Redirects to /login if there's no session, or if the session exists
 * but isn't linked to a row in `admins`. This is a defense-in-depth check —
 * RLS on the `admins`-gated tables is the actual enforcement boundary, this
 * just gives a clean redirect instead of a query silently returning nothing.
 */
export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?role=admin");
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("id, name")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!admin) {
    redirect("/login?role=admin&error=not_authorized");
  }

  return { user, admin };
}

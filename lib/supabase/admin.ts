import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

/**
 * SERVICE-ROLE client. Bypasses RLS entirely.
 *
 * The `server-only` import above makes any accidental import of this file
 * from a Client Component fail the build, rather than silently leaking the
 * service-role key to the browser bundle.
 *
 * Rules for using this client:
 *   1. Only call it from Server Actions or Route Handlers.
 *   2. ALWAYS re-verify the caller is an admin (see lib/auth/require-admin.ts)
 *      before doing anything with it — this client has no notion of "who is
 *      asking", it trusts the caller completely.
 *   3. Never return its raw query results directly to the client without
 *      thinking about what you're exposing.
 */
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to your server environment (never NEXT_PUBLIC_)."
    );
  }

  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

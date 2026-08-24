import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Admin Supabase client using service_role key.
 *
 * CRITICAL: This client bypasses RLS. Use ONLY in:
 * - Server-side route handlers
 * - Server actions
 * - Edge functions
 *
 * NEVER:
 * - Expose to the browser (§97)
 * - Return in API responses
 * - Store in client state
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL env variables"
    );
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

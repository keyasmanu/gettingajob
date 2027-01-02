import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseUrl, SupabaseConfigError } from "@/lib/env";

/**
 * Returns a client that bypasses Row Level Security. Only the cron route may
 * use it, because that job has no user session.
 */
export function createAdminClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new SupabaseConfigError(
      "Missing environment variable: SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return createClient(getSupabaseUrl(), key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

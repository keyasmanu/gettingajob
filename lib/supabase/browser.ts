"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/env";

let client: SupabaseClient | undefined;

/** Returns one browser client for the whole tab, so auth state stays in sync. */
export function createClient(): SupabaseClient {
  if (!client) {
    client = createBrowserClient(getSupabaseUrl(), getSupabasePublishableKey());
  }
  return client;
}

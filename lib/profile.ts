import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { DEFAULT_TIMEZONE, isValidTimeZone } from "@/lib/timezone";

/**
 * Reads the timezone from the user's profile. Falls back to Asia/Kolkata when
 * the profile row is missing or has an unusable value.
 */
export async function getUserTimeZone(
  supabase: SupabaseClient,
  userId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not read profile timezone:", error.message);
    return DEFAULT_TIMEZONE;
  }

  const timeZone = typeof data?.timezone === "string" ? data.timezone : "";
  return timeZone && isValidTimeZone(timeZone) ? timeZone : DEFAULT_TIMEZONE;
}

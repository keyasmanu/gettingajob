/** Raised when an environment value has the wrong shape. */
export class SupabaseConfigError extends Error {}

const SUPABASE_URL_PATTERN = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;
const LOCAL_URL_PATTERN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Reads the public Supabase settings and fails loudly when one is missing. */
function readPublicEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new SupabaseConfigError(
      `Missing environment variable: ${name}. Copy .env.example to .env.local.`,
    );
  }
  return value;
}

export function getSupabaseUrl(): string {
  const value = readPublicEnv("NEXT_PUBLIC_SUPABASE_URL").trim().replace(/\/+$/, "");
  if (!SUPABASE_URL_PATTERN.test(value) && !LOCAL_URL_PATTERN.test(value)) {
    throw new SupabaseConfigError(
      "NEXT_PUBLIC_SUPABASE_URL must be the project URL from Supabase (Project Settings -> Data API), for example https://your-project-ref.supabase.co. Do not use a supabase.com/dashboard link.",
    );
  }
  return value;
}

export function getSupabasePublishableKey(): string {
  return readPublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

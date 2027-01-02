/** Raised when an environment value has the wrong shape. */
export class SupabaseConfigError extends Error {}

const SUPABASE_URL_PATTERN = /^https:\/\/[a-z0-9-]+\.supabase\.co$/;
const LOCAL_URL_PATTERN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Next.js only inlines NEXT_PUBLIC_ values into browser code when the full name
 * is written out. process.env[name] is always undefined in the browser.
 */
const PUBLIC_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};

/** Reads the public Supabase settings and fails loudly when one is missing. */
function readPublicEnv(name: keyof typeof PUBLIC_ENV): string {
  const value = PUBLIC_ENV[name];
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

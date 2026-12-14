/** Reads the public Supabase settings and fails loudly when one is missing. */
function readPublicEnv(name: "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}. Copy .env.example to .env.local.`);
  }
  return value;
}

export function getSupabaseUrl(): string {
  return readPublicEnv("NEXT_PUBLIC_SUPABASE_URL");
}

export function getSupabasePublishableKey(): string {
  return readPublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

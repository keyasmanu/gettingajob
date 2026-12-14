# Skill: database and auth

## Setup
- Packages: `@supabase/supabase-js`, `@supabase/ssr`.
- Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (client-safe),
  SUPABASE_SERVICE_ROLE_KEY (server-only, used by the cron route only).
- Create separate helpers: browser client, server client (cookie-based), and an
  admin client that is never imported from client code.

## Schema rules
- Every table has `user_id uuid references auth.users not null` (rounds too, to keep RLS simple).
- Enable RLS on every table: `alter table X enable row level security;`
- Policy pattern, one per operation or a single `for all`:
  `using (auth.uid() = user_id) with check (auth.uid() = user_id)`
- Add indexes on `applications(user_id, deadline_at)` and `rounds(user_id, scheduled_at)`.
- Use a check constraint or enum for `status`.
- Create a `profiles` row on signup with a trigger on `auth.users`.

## Checks
- Log in as user A, confirm user B's rows are invisible.
- Confirm the anon key cannot read any table without a session.
- Confirm the service-role key does not appear in the client bundle.

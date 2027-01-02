@AGENTS.md

# Placement Tracker

Free-to-run portfolio app: a CS student tracks applications, deadlines and
interview rounds, and gets one daily email digest. Must be deployed, usable
through a demo account, and documented.

Plan: `placement-tracker-kit/PLAN.md`. Before working on an area, read its
playbook in `placement-tracker-kit/skills/`: `db-and-auth.md`,
`reminders-cron.md`, `ui-and-quality.md`.

## Stack (fixed)
Next.js App Router, TypeScript, Tailwind, Supabase (Auth + Postgres with RLS),
Resend (server-side only), Vercel Hobby with Vercel Cron.

## Hard rules
- Zero cost: no paid services. Cron runs at most once per day.
- Never read, print, edit or commit `.env*`. The owner adds all secrets.
- The service role key is server-only and used only by the cron route.
- `supabase/schema.sql` is already applied. Ask before changing it.
- RLS stays on every table. `user_id` comes only from the server session.
- Validate all input with zod. Redirect targets (`next`) are internal paths only.
- Show friendly errors; raw errors go to `console.error` only. Never log
  passwords, tokens or email bodies.
- No new packages or extra features without approval.

## Conventions
- Server Components by default. Mutations use Server Actions or route handlers.
- Store timestamps in UTC; display and compare calendar days in the profile
  timezone (default Asia/Kolkata).
- Rounds store status `done` but display "Completed" (labels in `types/round.ts`).
- Small files and functions, no `any`, shared types in `types/`.
- Mobile first, visible focus states, labelled inputs.

## Every task
1. Short plan, then wait for approval. Implement only that task.
2. Run `npm run lint && npx tsc --noEmit && npm run build`.
3. One focused commit. Never push without an explicit "push".
4. Say how to test it in the browser and what was not tested.

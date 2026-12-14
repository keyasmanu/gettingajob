# Placement Tracker: project knowledge

## Mission
Build a free-to-run web app where a CS student tracks placement and internship
applications, deadlines and interview rounds, and gets a daily email digest of
what is coming up. This is a portfolio project, so it must be deployed, usable
through a demo account without signup, and well documented.

## Stack (fixed, do not swap)
- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase: Postgres + Auth, with Row Level Security on every table
- Email: Resend (or Gmail SMTP via Nodemailer), server-side only
- Hosting: Vercel Hobby. Scheduling: Vercel Cron

## Hard constraints
- Zero cost. No paid APIs, no paid plans, no payments feature.
- Vercel Hobby cron runs at most once per day, and timing is only guaranteed
  within the scheduled hour. Never write a cron expression that runs more often.
- Free email tiers may restrict who you can send to. Keep sending behind one
  function (`lib/email.ts`) so the provider is easy to change.
- Secrets live in env vars only. Never commit `.env*`. The Supabase service-role
  key is server-only and never imported into client components.
- Hobby is for personal, non-commercial use.

## Data model
- profiles(id = auth user id, email, timezone default 'Asia/Kolkata')
- applications(id, user_id, company, role, job_url, status, applied_on, deadline_at, notes)
  status: wishlist | applied | oa | interview | offer | rejected
- rounds(id, application_id, user_id, type, scheduled_at, status, notes)
- reminders_sent(id, user_id, item_type, item_id, remind_date) with a unique
  constraint on (item_type, item_id, remind_date)

## Conventions
- Server Components by default. Add "use client" only when needed.
- Mutations go through Server Actions or route handlers, validated with zod.
- Store timestamps as timestamptz in UTC. Format for display in the user's timezone.
- Small files, small functions, no `any`. Shared types in `types/`.
- Mobile-first layouts. Visible focus states. Accessible labels on inputs.

## Commands
- Dev: `npm run dev`
- Check before every commit: `npm run lint && npx tsc --noEmit && npm run build`

## Definition of done (every task)
1. Lint, types and build pass.
2. The feature works in the browser, not just compiles.
3. No secrets in the diff.
4. One focused commit with a clear message.

## Playbooks
Read the matching file in `skills/` before working on that area:
- skills/db-and-auth.md: tables, RLS, Supabase client setup
- skills/reminders-cron.md: digest email and the Vercel cron route
- skills/ui-and-quality.md: UI patterns, review checklist, README

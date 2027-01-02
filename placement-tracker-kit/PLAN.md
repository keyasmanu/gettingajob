# Build plan

Rules for a smooth session
- One task per prompt. Ask for a short plan first, approve it, then let it edit.
- Run the check command and commit after every task.
- Start a fresh session per phase. `CLAUDE.md` carries the context.
- If an answer looks wrong, paste the exact error instead of describing it.

## Phase 1: Foundation
- [x] 1.1 Scaffold Next.js (TypeScript, Tailwind, App Router), push to GitHub.
  Prompt: "Scaffold the Next.js app per CLAUDE.md, then show me the folder structure. Do not add features yet."
- [x] 1.2 Create Supabase tables and RLS.
  Prompt: "Read skills/db-and-auth.md. Write supabase/schema.sql for the tables in CLAUDE.md with RLS policies. I will run it in the Supabase SQL editor."
- [x] 1.3 Add Supabase clients and env var template.
  Prompt: "Add browser and server Supabase clients and a .env.example. Do not create or edit .env.local."
- [ ] 1.4 Deploy the empty app to Vercel and add env vars there.

## Phase 2: Core tracker
- [x] 2.1 Sign up, login, logout, and route protection.
- [x] 2.2 Applications: list, add, edit, delete with zod validation.
- [x] 2.3 Status board grouped by status (list first, drag and drop later).
- [x] 2.4 Rounds: add, edit and delete rounds on an application page.

## Phase 3: Deadlines
- [x] 3.1 "Upcoming" page: deadlines and rounds sorted by date, overdue highlighted.
- [x] 3.2 Filters by status and company, plus search.

## Phase 4: Email reminders
- [x] 4.1 `lib/email.ts` with one `sendDigest(to, items)` function.
- [x] 4.2 `/api/cron/reminders` route.
  Prompt: "Read skills/reminders-cron.md and implement the route exactly as described."
- [ ] 4.3 `vercel.json` with one daily cron. Test the route by hand with the secret header.
- [ ] 4.4 Redeploy and confirm one real digest arrives.

## Phase 5: Portfolio polish
- [ ] 5.1 Seeded demo account and a "Try the demo" button.
- [x] 5.2 Responsive pass and dark mode.
- [x] 5.3 README with screenshots, features, stack and local setup (see skills/ui-and-quality.md).
- [ ] 5.4 Add the live link, repo and one result line to the portfolio.

## Stretch
CSV export, Kanban drag and drop, stats dashboard, Add to Google Calendar links.

# Placement Tracker

Track placement and internship applications, deadlines and interview rounds in
one place, and get a daily email of what is coming up.

**Live demo:** `ADD-LIVE-URL` (click **Try the demo**, no signup needed)

The demo is a shared account with made-up data. Please do not enter real details.

## Screenshots

<!-- Add the images to docs/screenshots/, then replace each line below with:
![Status board](docs/screenshots/board.png) -->

- _Screenshot to add: status board_
- _Screenshot to add: Upcoming page with an overdue item_
- _Screenshot to add: applications list on a phone, in dark mode_

## Features

- **Applications:** add, edit and delete applications with a status, deadline, job link and notes
- **Status board:** one column per status, from wishlist to offer
- **Interview rounds:** schedule rounds for each application and mark them completed
- **Upcoming page:** deadlines and rounds sorted by date, with overdue items labelled
- **Search and filters:** by text, status and company, kept in the URL
- **Daily email digest:** one email listing what is due in the next 48 hours
- **Accounts:** sign up, log in and reset a password by email
- **Responsive, with dark mode** that follows the device setting

## Tech stack

- Next.js 16 (App Router), React 19 and TypeScript
- Tailwind CSS 4
- Supabase (Postgres and Auth)
- zod for input validation
- Resend for email
- Vercel for hosting and the daily cron job

## How it works

- **Data access:** every table has Row Level Security, so the database itself
  limits each user to their own rows. The server takes the user ID from the
  session, never from a form.
- **Changes:** forms use Server Actions, and zod checks the input on the server.
- **Dates:** times are stored in UTC and shown in the user's timezone. "Today"
  and "Tomorrow" are worked out by calendar day in that timezone.
- **Reminders:** Vercel Cron calls `/api/cron/reminders` once a day with a secret
  header. The route finds items due in the next 48 hours, sends one digest per
  user, then records what it sent. An item is normally emailed once, and again
  only if its due date moves to another day.
- **Service role key:** the key that bypasses Row Level Security is used only by
  the cron route and never reaches the browser.

## Local setup

You need Node.js 20.9 or newer and a free Supabase project.

1. Clone the repo and install the packages:

   ```bash
   git clone https://github.com/keyasmanu/gettingajob.git
   cd gettingajob
   npm install
   ```

2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. In Supabase, open **Authentication > URL Configuration** and add
   `http://localhost:3000/**` to the redirect URLs.
4. Create `.env.local` with the variables below.
5. Start the app with `npm run dev` and open <http://localhost:3000>.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The app |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The app |
| `SUPABASE_SERVICE_ROLE_KEY` | Email reminders (keep secret) |
| `RESEND_API_KEY` | Email reminders (keep secret) |
| `CRON_SECRET` | Email reminders (keep secret) |
| `EMAIL_FROM` | Optional: a sender on your verified domain |
| `DEMO_USER_EMAIL` | Optional: demo account |
| `DEMO_USER_PASSWORD` | Optional: demo account (keep secret) |

**Demo account (optional):** create a user in Supabase with an email that starts
with `demo@`, set the same email at the top of `supabase/seed-demo.sql`, and run
that file in the SQL Editor. Run it again at any time to reset the demo.

**Checks:** `npm run lint && npx tsc --noEmit && npm run build`

## Limits

- The digest is sent once a day, so there are no "interview in 1 hour" alerts.
- On Vercel's free plan, the job can run at any time within its scheduled hour.
- Without a verified domain, Resend delivers only to the Resend account owner's
  email address.
- Demo visitors share one account, so they can see and change each other's edits.

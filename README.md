# Placement Tracker

A full-stack web app that keeps job and internship applications, deadlines and
interview rounds in one place, and emails a daily summary of what is due.

**Next.js 16 · React 19 · TypeScript · Supabase (Postgres) · Tailwind CSS 4**

![Dashboard with application counts by status and a list of items that need attention](docs/screenshots/dashboard.jpg)

## Why I built it

During placement season, students track many companies at once: different
deadlines, online assessments and several interview rounds. Spreadsheets hold
the data but do not show what needs attention today. This app does.

## Features

- **Dashboard:** counts for each status, plus overdue items and what is due next
- **Applications:** add, edit and delete applications with a status, deadline, job link and notes
- **Status board:** one column per status, from wishlist to offer
- **Interview rounds:** schedule rounds for each application and mark them completed
- **Upcoming page:** every deadline and round in date order, with overdue items labelled
- **Search and filters:** by text, status and company, kept in the URL so views can be bookmarked
- **Daily email digest:** one email listing what is due in the next 48 hours
- **Accounts:** sign up, log in and reset a password by email
- **Demo mode:** a shared account with made-up data, so visitors can try it without signing up
- **Responsive, with dark mode** that follows the device setting

| Status board | Upcoming, on a phone in dark mode |
| --- | --- |
| <img src="docs/screenshots/board.jpg" alt="Status board with a column of application cards for each status" width="560"> | <img src="docs/screenshots/upcoming-mobile.jpg" alt="Upcoming page on a phone, with an overdue deadline in red" width="240"> |

## How it works

```mermaid
flowchart LR
  Browser -->|Pages and Server Actions| App[Next.js on Vercel]
  App -->|User session, RLS applied| DB[(Supabase Postgres)]
  Cron[Vercel Cron, once a day] -->|Secret header| Job[Reminders route]
  Job -->|Service role key| DB
  Job -->|One digest per user| Resend
```

## Engineering decisions

- **Privacy is enforced by the database.** Every table has Row Level Security,
  so a user can reach only their own rows even if the app code has a bug. The
  server takes the user ID from the session, never from a form.
- **Input is checked on the server.** Forms use Server Actions, and zod validates
  the input before anything is saved.
- **Dates follow the user's timezone.** Times are stored in UTC. "Today",
  "Tomorrow" and "Overdue" are worked out in the timezone on the user's profile.
- **Reminders avoid repeats.** The job records each item only after its email is
  sent. An item is normally emailed once, and again only if its due date moves to
  another day. One user's failure does not stop the others.
- **The powerful key has one job.** The service role key bypasses Row Level
  Security, so only the reminders route uses it, and it never reaches the browser.
- **It runs on free plans.** One daily cron job and a single email function keep
  it within the free limits of Vercel, Supabase and Resend.

## Project structure

| Path | Contents |
| --- | --- |
| `app/(app)` | Logged-in pages: dashboard, applications, board and upcoming |
| `app/(auth)` | Sign up, log in and password reset |
| `app/api/cron/reminders` | The daily reminders route |
| `lib` | Database queries, validation, dates, email and reminders |
| `supabase` | Database schema with RLS policies, and demo data |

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

## Ideas for later

- Fill in an application from a pasted job link or message
- Calendar export for deadlines and rounds
- Automated tests and error monitoring

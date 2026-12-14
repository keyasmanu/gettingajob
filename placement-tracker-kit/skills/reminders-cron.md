# Skill: daily digest and cron

## Route: app/api/cron/reminders/route.ts
1. Reject unless `request.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}``
   (return 401). Vercel sends this header when CRON_SECRET is set as an env var.
2. Use the admin Supabase client (no user session in cron).
3. Find, per user, applications with deadline_at and rounds with scheduled_at
   between now and now + 48 hours.
4. Skip items already in reminders_sent for today (item_type, item_id, remind_date).
5. Send ONE digest email per user listing everything: title, company, date and
   time in the user's timezone.
6. Insert the sent items into reminders_sent after the email succeeds.
7. Return JSON with counts. Log errors, never log secrets or full email bodies.

## vercel.json
```json
{ "crons": [{ "path": "/api/cron/reminders", "schedule": "30 2 * * *" }] }
```
- 02:30 UTC lands in the 7:30 to 8:30 AM window in India. Hobby may fire anywhere
  in that hour.
- Only ONE daily schedule. More frequent expressions fail the deploy on Hobby.

## Testing
- Call locally: `curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders`
- Insert a test round due tomorrow, run it twice, and confirm only one email is sent.

## Limits to remember
- A daily digest cannot send "interview in 1 hour" alerts. Do not promise that in the UI.

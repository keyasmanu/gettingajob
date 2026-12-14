# Skill: UI and quality

## UI patterns
- Status shown as a colored badge, always with text (not color alone).
- Forms: label every input, show inline validation errors, disable submit while saving.
- Empty states say what to do next ("Add your first application").
- Dates shown in the user's timezone with relative hints ("in 2 days"); overdue in a clear warning style.
- Mobile first. Tap targets at least 44px.

## Review checklist (run before each commit)
- [ ] Lint, types, build pass
- [ ] No secrets or `.env*` in the diff
- [ ] RLS still enabled on any new table
- [ ] Loading and error states exist
- [ ] Works at phone width

## README structure
1. Name, one-line pitch, live demo link, demo login
2. Screenshot or GIF
3. Features
4. Tech stack
5. How it works (short: auth, RLS, daily cron digest)
6. Local setup and env vars (names only, no values)
7. Limits (free tiers, one digest per day)

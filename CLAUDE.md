# Project notes for Claude

## Git workflow (owner's standing instruction)
- After finishing and verifying a change, commit it and merge it into `main` automatically
  (fast-forward when possible), then push `main`. Do not wait to be asked.
- Before merging, run `npm run verify` and `npm run build`; only merge if both pass.

## Project basics
- Next.js site for the "Sleeping in Dirty Sheets" casting call. See README.md.
- Character data: `data/characters.json`. Site settings (email, location, filming dates): `lib/site.ts`.
- Audition emails are sent through Brevo (server-side env vars `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`).
- Official casting email: sleepingindirtysheets26@gmail.com.

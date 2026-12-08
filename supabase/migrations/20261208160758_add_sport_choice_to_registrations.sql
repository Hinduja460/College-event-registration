/*
# Add sport_choice column to registrations

1. Plain-English explanation
The intramural sports sign-up event covers several sports (basketball, soccer,
volleyball, flag football, tennis, swimming) in one registration. This adds a
single optional field so attendees can say which sport they want to play.

2. Modified Tables
- `registrations`: new column `sport_choice` (text, nullable) — the sport the
  attendee wants to play. Null for non-sports events.

3. Security
- The existing insert grant is widened to cover the new column so the public
  registration form can save it. No new policies needed; row level security
  behaves exactly as before.

4. Important notes
- Column is nullable and has no default, so existing registrations stay valid.
*/

ALTER TABLE registrations ADD COLUMN IF NOT EXISTS sport_choice text;

GRANT INSERT (event_id, full_name, email, sport_choice) ON registrations TO anon, authenticated;

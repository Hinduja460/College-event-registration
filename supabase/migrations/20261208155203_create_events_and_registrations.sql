/*
# Create events and registrations tables (single-tenant, no auth)

1. Plain-English explanation
This migration creates the data storage for a college event registration app that
does not require accounts. Anyone can browse upcoming events, and anyone can
register for an event by submitting their name and email. Registered counts are
tracked automatically so events can show "spots remaining".

2. New Tables
- `events`
  - `id` (uuid, primary key) - unique identifier for the event
  - `title` (text, not null) - event name, e.g. "Spring Career Fair"
  - `description` (text, not null) - what the event is about
  - `category` (text, not null) - e.g. Sports, Music, Academic, Social, Workshop
  - `location` (text, not null) - where it happens, e.g. "Main Quad"
  - `starts_at` (timestamptz, not null) - when the event begins
  - `capacity` (integer, not null) - max number of attendees
  - `image_url` (text, nullable) - photo shown on the event card
  - `created_at` (timestamp) - when the row was added
- `registrations`
  - `id` (uuid, primary key)
  - `event_id` (uuid, not null, foreign key to events, deletes cascade)
  - `full_name` (text, not null) - attendee name
  - `email` (text, not null) - attendee email
  - `created_at` (timestamp) - when they registered

3. Modified Tables
- none

4. Security
- Row Level Security enabled on both tables.
- Policies allow anon + authenticated to SELECT events, SELECT registration
  counts, and INSERT registrations. This is intentional: the app has no sign-in
  and the data is public/shared.
- Registrations are readable via a count view (`event_registration_counts`) so
  the UI can show spots remaining without exposing attendees' personal details
  (name/email) to the public.
- Grants given to anon + authenticated for exactly the verbs the app uses.

5. Important notes
- Registration count view is a security_invoker view summing registrations per event.
- Duplicate registrations for the same event + email are prevented with a
  unique index, so a person cannot sign up twice for the same event.
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  location text NOT NULL,
  starts_at timestamptz NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS registrations_event_email_unique
  ON registrations (event_id, lower(email));

CREATE INDEX IF NOT EXISTS events_starts_at_idx ON events (starts_at);
CREATE INDEX IF NOT EXISTS registrations_event_id_idx ON registrations (event_id);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Counts of registrations per event. security_invoker so it respects RLS.
CREATE OR REPLACE VIEW event_registration_counts
WITH (security_invoker = true) AS
SELECT event_id, count(*)::int AS registration_count
FROM registrations
GROUP BY event_id;

GRANT SELECT ON events TO anon, authenticated;
GRANT SELECT ON event_registration_counts TO anon, authenticated;
GRANT INSERT (event_id, full_name, email) ON registrations TO anon, authenticated;

DROP POLICY IF EXISTS "Public can view events" ON events;
CREATE POLICY "Public can view events" ON events
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can register" ON registrations;
CREATE POLICY "Anyone can register" ON registrations
FOR INSERT TO anon, authenticated
WITH CHECK (true);

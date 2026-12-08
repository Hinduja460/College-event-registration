# Project memory

## Product intent & audience

- College event registration app ("Westbrook College Events"): public events catalog with self-serve registration.
- Audience: students/visitors browsing events; future direction suggested: organizer view for creating/managing events, and confirmation emails.

## Brand personality & voice

- Friendly, welcoming tone ("You're in!" confirmation; gentle duplicate-registration warning rather than an error).
- Headline copy iterated with user: original "find your people, make your semester" rejected; now "What will you show up for?" with a short intro line about exploring everything at Westbrook. User is particular about front-page copy.

## Visual design & UX direction

- Event cards use real photos; card shows date, time, location, spots-remaining progress bar, Register button.
- Landing header introduces the college and teases the next upcoming event (countdown-style).
- Catalog supports category filters (Academic, Music, Workshop, Arts, Sports), keyword search, sort by soonest or "filling up fast".
- Registration flow: modal/form (name + email) → confirmation screen → button persists as "You're registered" on that device.
- Conditional form fields: sports event registration adds a "Which sport would you like to play?" dropdown (basketball, soccer, volleyball, flag football, tennis, swimming); other events keep the simple form.
- Avoid harsh errors for duplicate signups; use soft warnings.

## Decisions, constraints & rationale

- Backend: Supabase (events + signups tables); spot counts update live from DB.
- Sports offerings consolidated: replaced separate homecoming basketball event with one "Intramural Sports Sign-Up Day" — single registration covering all sports, per user preference.
- Signup record stores chosen sport (new field on signups) so one event can serve multiple sports.
- Row-level security: public can read event names and signup counts only; attendee names/emails stay private.
- Duplicate registration prevented per email+event, with friendly UX feedback.

## Open questions & assumptions

- Sample events are seeded demo data (career fair, music festival, hackathon, art showcase, intramural sports sign-up, graduation); real data/organizer workflow not yet confirmed.
- No browser verification done; new headline and sport-picker flow need user confirmation.
- Whether confirmation emails and an organizer (create/edit events) view are wanted — offered but not yet requested.
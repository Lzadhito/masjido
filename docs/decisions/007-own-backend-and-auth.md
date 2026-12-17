# ADR-007: Own backend and login, no Supabase

Date: 2026-12-04. Status: accepted (Dito). Replaces the Supabase parts of ADR-001 and all of ADR-005. Narrows ADR-006 to "where to host".

## Context
Magic-link login is painful: links open in the wrong in-app browser on phones, land in spam, and expire. Dito also decided not to use Supabase at all (lock-in, account ownership, cost, free-tier pausing; see ADR-006). Without Supabase, nothing handles logins or talks to the database for us.

## Decision
- **No Supabase**: not for the database, login, permissions API or photo storage.
- **Own small API:** TanStack Start server functions. The browser no longer talks to the database directly.
- **Database:** plain Postgres. Row-level security, triggers and the pgTAP checks stay. Supabase's `auth.uid()` and `auth.jwt()` are replaced by our own `app.user_id()`, which reads the user the API sets for each request. Permission rules stay in the database.
- **Login library:** Better Auth. Users and sessions live in our own Postgres tables.
- **Login methods for staff:**
  - **A. Email code (6 digits)**: typed in the same browser, so no link to open.
  - **B. Google**
  - **C. Kakao**
- **Invites are one-time links, not emails.** An admin creates an invite (role and places) and gets a link (`/admin/join?code=…`) to copy and send, for example in KakaoTalk. The person opens it, signs in with A, B or C, and the invite becomes their staff record. Links are single-use and expire; the admin sees who claimed each one. Reason: Kakao may not give us an email address (needs checking), so invites cannot depend on email.
- **Signing in alone still grants nothing.** Without a claimed invite, a user has visitor rights only.
- **Local first, no outside accounts.** Everything runs in Docker Compose:
  - Postgres
  - Mailpit catches login-code emails (read them at `localhost:8025`)
  - a mock OAuth server stands in for Google and Kakao (type any email to log in)
  - photos are saved in a folder on disk
- **Keep hosting open:** sending email and storing photos each sit behind one small interface (local version now, real one later). The database driver is `postgres.js`, which runs on both Node and Cloudflare Workers. Server code avoids Node-only APIs outside the disk photo store.

## Rejected
- **Magic links:** the phone and spam problems above.
- **Email and password:** needs email confirmation anyway (otherwise someone can claim an invite by signing up with the invited email first), plus password resets.
- **Admin-set passwords:** admins handle other people's passwords.
- **SMS codes:** cost, and invites would move to phone numbers.
- **Passkeys:** maybe later, once people already have an account.

## Consequences
- cp5 (admin) and cp6 (moderators) keep their schema and rules, but login, the ~25 Supabase client calls and photo upload are rewritten (change `cp9-own-backend-and-auth`).
- `supabase/` moves to a plain Postgres layout run with `psql` and `pg_prove` instead of the Supabase CLI.
- We now own security work Supabase did for us: sessions, rate limits on login codes, CSRF on server functions.
- Hosting still needs a server (VPS, or Workers plus hosted Postgres). Still decided in ADR-006.
- **Before go-live:** register real Google and Kakao apps, pick an email provider, and test real Kakao login (does it give an email, and how does its consent screen look).

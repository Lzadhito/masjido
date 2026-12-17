# ADR-001: Stack

Date: 2026-11-29. Status: accepted (Dito). **Supabase replaced** by our own API, Postgres and Better Auth on 2026-12-04, see ADR-007.

## Decision
- TanStack Start with React, **SPA mode** (no SSR until needed).
- Supabase for database, auth, permissions and photo storage.
- Admin and moderator screens are built by us. No Payload.
- Repo is on Dito's personal account, ownership to be passed on later.
- Specs move to Nexlok ECP, replacing OpenSpec (changed 30 Nov 2026; before: specs in the repo, no Nexlok). Not connected yet: `openspec/` holds the drafts until then.

## Rejected
- Next.js: not wanted.
- Solid 2: stable only since mid-November 2026; too new for a mid-January build.
- Payload: its TanStack Start adapter is beta, and it needs a running server.

## Consequences
- Row-level security is the only real permission guard.
- Moderator invites need a Supabase Edge Function (secret key).
- We write the admin screens and the audit trail ourselves.
- Shared place links get no per-place preview until SSR or prerendering is added.

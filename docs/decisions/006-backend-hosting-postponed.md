# ADR-006: Backend hosting is undecided (Supabase cloud postponed)

Date: 2026-12-03. Status: **open**, owner Dito. Update 2026-12-04: Supabase is dropped (ADR-007); only where to host the API and Postgres is still open.

## Context
ADR-001 chose Supabase. Dito is no longer sure, for four reasons: lock-in, who owns the accounts later (Byungchan, Omar), cost, and free-tier limits (idle projects pause).

## What is portable
- Plain Postgres: schema, row-level security, audit triggers, community rules, the report limit, and the 64 pgTAP checks in `supabase/tests/`.
- Only login (magic link, `claim_invite`) and the photo bucket are Supabase-specific.
- Client code touches Supabase in 3 files (`src/lib/adminApi.ts`, `src/lib/directory.tsx`, `src/routes/admin.tsx`), about 25 calls.

## Decision for now
- Do **not** create a cloud project or hosting yet. Build and test on the local stack with the invented sample data (`supabase/seed.sql`).
- New database rules stay plain SQL in `supabase/migrations/`, so any Postgres host can run them.

## Options to compare when we decide
Supabase cloud (Seoul) · plain Postgres or self-hosted Supabase on a cheap VPS · own API on Cloudflare · Omar's Nexlok ECP backend (unknown scope, ask Omar what it provides).

## Deadline
Decide by early January 2027, which leaves time to migrate before data entry and QR printing. Real data and public URLs wait for this decision.

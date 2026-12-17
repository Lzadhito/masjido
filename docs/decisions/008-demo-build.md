# ADR-008: Demo build with local-only data

Date: 2026-12-04. Status: accepted (Dito). Change: `openspec/changes/demo-mode-local-data`.

## Context
Byungchan needs a live link to try the app as admin and as visitor now, before the backend (ADR-006, ADR-007) and hosting exist, with dummy data and no outside accounts.

## Decision
- **One flag:** `VITE_DEMO=1` builds a demo. The normal build is unchanged.
- **Local data:** the demo swaps `adminApi`, `PlaceMap` and `supabase` for local versions at build time (`vite.config.ts`). Data lives in one localStorage value, seeded from `src/data/places.ts`. Photos are small data URLs.
- **Same surface:** `src/lib/demo/api.ts` must export what `adminApi.ts` exports; a type check in `api.test.ts` fails if they drift (also after cp9).
- **Admin and visitor only:** a one-button "Enter as admin" replaces login. No moderators, invites or approval flow in the demo.
- **Map:** pins on a plain background. No tiles, no Google, no outside requests.
- **Hosting:** Netlify from the orb or git, at the root of `*.netlify.app`, with a catch-all rewrite to `_shell.html`. Not GitHub Pages: the repo is private and the app expects `/`.

## Consequences
- Edits exist only in one browser. Another device or cleared site data shows the original dummy data.
- Nothing in the demo is a security boundary.
- When real data goes live, deploy a separate site without `VITE_DEMO`.

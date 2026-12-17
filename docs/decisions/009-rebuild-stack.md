# 009: Rebuild on Solid 2, MapLibre and Supabase

Date: 2026-12-17

## Decision
- Solid 2 with `@solidjs/router`, Vite, Tailwind 4, TypeScript. Static single-page app, no server of our own.
- Supabase for database, auth and photos.
- MapLibre GL with OpenFreeMap tiles.
- Static hosting on Cloudflare (proposed until the first deploy).

## Reverses
- ADR-001 (TanStack Start with React).
- ADR-002 (Google Maps).
- ADR-007 (own backend and auth). Change `cp9` is dropped.

## Trade-offs
- Solid 2 is new: fewer libraries support it (TanStack Router does not).
- OpenFreeMap has less street detail in Korea than Google. Check on a phone before launch.

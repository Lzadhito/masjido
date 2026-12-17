# ADR-002: Map provider

Date: 2026-11-29, decided 2026-12-02. Status: **decided**: Google Maps.

## Decision

Google Maps (Maps JavaScript API) for the display map, loaded on demand. Directions keep the Naver / Kakao / Google deep links from cp1.

## Why

- Best English labels, which matters most for tourists, and good Korean coverage since the 2026 map-data export approval.
- halalmap.org also uses it, so users already know the look; we differ in layout details, pins and freshness (see `openspec/changes/cp2-map-and-near-me`).

## Alternatives not chosen

- MapLibre + OpenFreeMap: no key or cost, but thinner street detail in Korea.
- Kakao: Korean-only labels. Naver: needs a Naver Cloud account and card.

## Open: account ownership

A shared Google Cloud project and billing account will hold the key; **the owner is not chosen yet**. Until then the app reads `VITE_GOOGLE_MAPS_API_KEY` and `VITE_GOOGLE_MAPS_MAP_ID` (empty in `.env.example`); without them the map shows "unavailable" and everything else works.

When the account exists: restrict the key to our domains and the Maps JavaScript API only, and set a daily quota cap. Check current free allowance and pricing then.

## First-load baseline (2 Dec 2026, for cp3)

Lighthouse 13.6 (`lighthouse` dev dependency), default mobile profile (simulated slow 4G, 4x CPU), headless Chromium, production build, three runs each, identical within noise:

| Build | Performance | FCP | LCP | TBT | Transferred |
|---|---|---|---|---|---|
| No map key (list only) | 100 | 0.9 s | 0.9 s | 0 ms | 159 KiB |
| Place page, no map key (`/places/seoul-central-masjid`) | 100 | 0.8 s | 0.8 s | 0 ms | 131 KiB |
| Dummy key (Google script loads, no tiles) | 79-81 | 0.9 s | 5.1-5.6 s* | 70-90 ms | 795 KiB |

\* **Not a valid map LCP.** With a dummy key the largest element is Google's own "Oops! Something went wrong" box, which appears late. A real key paints tiles instead, so the true LCP with a map is unknown until the Google Cloud account exists.

What the numbers do show: our own code is fast (list-only home and place page: performance 100, accessibility 100), and loading Google's script adds about 640 KiB and 70-90 ms of blocking time. Whether that keeps the home page under 90 must be re-measured with a real key (`VITE_GOOGLE_MAPS_API_KEY` at build time); a keyless map only works in `vite dev`, not in a production build.

Run it with: `pnpm build`, then Lighthouse against the served `dist/client` with `CHROME_PATH` set to any Chromium. The pre-rendered `_shell.html` takes its asset names from the default `dist/` folder, so build into the default folder when measuring.

## Re-measure (3 Dec 2026, cp3 5.2)

Same method, production build against the local Supabase stack (sample data), no map key, three runs: **performance 92-93, accessibility 100**, FCP 0.8 s, LCP 3.2-3.4 s, TBT 0-10 ms, 207 KiB. This meets the 90 target. LCP rose from 0.9 s because the list now waits for the database fetch after the page loads. The result with a real map key is still unknown. If it falls under 90, next step is a prerendered list or SSR (new ADR).

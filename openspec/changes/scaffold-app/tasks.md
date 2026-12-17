# Tasks

## 1. Brief and app skeleton

- [x] 1.1 Copy `CLAUDE.md` from the old repo, rewrite "Technical direction" and the design-screenshot note; verify it names no React, TanStack or Google Maps as current
- [x] 1.2 Set up Vite, Solid 2, TypeScript, Tailwind 4, Biome and Vitest with pinned Node and pnpm; verify `pnpm build`, `pnpm typecheck` and `pnpm check` pass
- [x] 1.3 Add routes `/`, `/places/$id` and a lazy `/admin`, plus a not-found page; verify each opens by direct URL in `pnpm preview`

## 2. Portable code

- [x] 2.1 Copy `src/lib` framework-free files, `src/data/places.ts`, `scripts/gen-seed.ts` and both test files from the working tree; move `ui` and `toPlace` into `.ts` modules; verify the 29 non-demo tests (the other 23 cover demo mode, which is skipped) and typecheck pass
- [x] 2.2 Copy `supabase/`, `public/`, `docs/` (admin setup, sample CSV, offline notes, decisions, superpowers) and specs to `docs/reference-specs/`; verify the regenerated `seed.sql` is unchanged and no `.env` or secret file was copied
- [x] 2.3 Add an ADR recording the new stack and which ADRs it reverses (002, 007); verify it is in `docs/decisions/`

## 3. Map and preview

- [x] 3.1 Show the sample places as markers on a lazy-loaded MapLibre map with a failure message; verify pins appear, MapLibre is in its own chunk and the page still renders with tiles blocked
- [x] 3.2 Deploy to Cloudflare (owner signs in first); verify a `/places/<id>` deep link loads on the preview URL
- [x] 3.3 Owner opens the preview on a phone; verify street detail around Itaewon is acceptable

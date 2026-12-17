# Design

## Context

See proposal.md - Why. The handoff is `../ummahood/docs/handoff-solid-rebuild.md`. No SSR and no server of our own.

## Goals / Non-Goals

**Goals:** show that Solid 2, its router, MapLibre and static hosting work together; green tests and typecheck.

**Non-Goals:** visual design, data from Supabase, service worker registration.

## Decisions

| Area | Choice | Why / alternative |
|---|---|---|
| UI | `solid-js` + `@solidjs/web` 2.0.5 | Write from the docs, not Solid 1 memory |
| Build | Vite 8, `@solidjs/vite-plugin` 3, TypeScript 7, pnpm | Drop to TypeScript 6 if 7 causes trouble |
| Router | `@solidjs/router` 2 | `@tanstack/solid-router` supports Solid 1 only |
| Map | `maplibre-gl` 6, OpenFreeMap tiles, no wrapper | Plain DOM library |
| Data | `@supabase/supabase-js` | Added when the database change starts |
| Style | Tailwind 4 | Class strings carry over |
| Test / lint | Vitest 5, Biome | Component tests wait: `@solidjs/testing-library` for Solid 2 is still an RC |
| Hosting | Cloudflare static assets, SPA fallback | Old repo used Netlify. Cloudflare serves static files without a request limit (not rechecked) |
| Head tags | Static tags in `index.html` | Without SSR, link previews only see that file |

- Admin route and MapLibre are lazy chunks, to keep the first screen small.
- `lib.test.ts` imports `ui` from the React `i18n.tsx` and `toPlace` from `directory.tsx`. Move both into plain `.ts` modules.
- Old `openspec/specs/` go to `docs/reference-specs/`: they describe behavior this app does not have yet.
- Node 22 and the pnpm version are pinned in the repo.

## Risks / Trade-offs

- [Solid 2 is weeks old] → follow https://docs.solidjs.com/migration/from-solid-1; the preview is the proof.
- [MapLibre 6 is a new major] → check its docs for the marker and fit-bounds APIs.
- [OpenFreeMap street detail in Korea] → check Itaewon on a real phone before going further.

## Migration Plan

Nothing to migrate. The old demo stays online for comparison.

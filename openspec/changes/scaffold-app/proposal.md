# Proposal

## Why

Halal Map is being rebuilt on Solid 2, MapLibre and Supabase. Solid 2 and its router are new, so the stack has to be proven on a deployed preview before any feature is built on it. A usable build is due mid-January 2027.

## What Changes

- Copy the project brief from the old repo and rewrite its technical direction. Drop the claim that design screenshots exist.
- New static single-page app with three routes: `/`, `/places/$id`, `/admin`.
- Bring over the framework-free code, its tests, the Supabase folder, public assets and docs.
- A MapLibre map showing the sample places.
- A deployed preview.

Out of scope: database connection, login, real screens, i18n UI, offline support.

## Capabilities

### New Capabilities
None. This is tooling and a technical proof (`skip_specs: true`); product behavior is specified by the later changes.

### Modified Capabilities
None.

## Impact

Everything in this repo is new. Source: `../ummahood`, copied from its **working tree** (the CSV importer changes and `docs/superpowers/` are uncommitted). Needs a Cloudflare account for the preview.

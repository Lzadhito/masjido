# ADR-004: Database model, roles and report limits

Date: 2026-12-02. Status: accepted for build; items marked **confirm** need Byungchan.

## Model
Tables: `categories`, `halal_levels`, `regions` (with country), `places`, `staff`, `place_moderators`, `reports`, `audit_log`.
Lists are rows, not enums. Translated text is `jsonb` `{en, ko}` (English required). Coordinates are plain `lat`/`lng`
plus a generated PostGIS `location` for later distance queries. Place ids are readable slugs (they appear in URLs).

## Roles (row-level security is the only real guard)
- **Visitor:** reads published places and the lists; sends reports through `submit_report()` only.
- **Moderator:** updates only places linked to them; cannot create places, change lists, or touch staff and links.
- **Admin:** everything. Staff exist only if an admin creates a `staff` row (invite-only; sign-up alone grants nothing).
- **Confirm:** moderators edit own places directly, new places need approval (cp6). Scope is places, not regions.

## History
Database triggers write `audit_log` for places and lists (who, when, before, after). No API role can update or delete it.

## Reports
No login. Limit: 3 per device token per place per day, note up to 500 characters, no IP stored. The token is a random id in
the browser, so a determined spammer can rotate it; add a captcha if abuse appears.

## Privacy
Public rows carry the verifier's display name only (`verified_by_name`), never an account id or email. **Confirm** that
showing a name is fine.

## Search
Search, filter and Near me stay in the browser (hundreds of places, one fetch, works offline). Revisit past ~2,000 places.

## Offline
The loader saves the last successful fetch in the browser and shows it with a "saved copy" label if the database is unreachable.

# Tasks

## 1. Database

- [ ] 1.1 Migration: `prayer-room` category, `filter_group` on categories and a `filter_groups` list (read by all, written by admins, audited), relabel musalla; verify `supabase db reset` passes
- [ ] 1.2 Migration: `opening_hours`, `hours_note` (copied from `hours`, then `hours` dropped), `jumuah`, `prayer_times`, `prayer_times_updated`, `ownership`, `station`; extend the category trigger; verify with new SQL tests for each rejection in the spec
- [ ] 1.3 Add offer `quran-copies`; verify it appears for masjid and musalla only

## 2. App data code

- [ ] 2.1 Types and sample data in `src/data/places.ts`; move multi-faith sample rows to `prayer-room`; verify typecheck
- [ ] 2.2 `lib/hours.ts`: parse the sheet format, and `openState(hours, now)` in Asia/Seoul; verify unit tests for the spec scenarios (time zone, past midnight, no hours)
- [ ] 2.3 Validator, `toPlace` and the importer for the new fields; verify importer tests for each new column and the error line
- [ ] 2.4 Regenerate `seed.sql` and update `docs/sample-places.csv`; verify `pnpm test`, `pnpm typecheck`, `pnpm check`

## 3. Hand-off

- [ ] 3.1 Update the place data sheet doc with the new columns and hours format; verify Byungchan has the column list

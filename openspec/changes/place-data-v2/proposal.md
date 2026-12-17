# Proposal

## Why

The Phase 1 mockups (Explore, Place detail, Share, Saved, Settings) show information the database cannot hold yet: "Open now (Closes 22:00)", Jumu'ah time, the masjid's own prayer times, a waqf / owned badge, the nearest station, and a separate category for multi-faith prayer rooms. Every screen change after this one reads these fields, and Byungchan's data sheet needs its final columns before real data entry in mid-January. So the data comes first.

## What Changes

- New category **prayer-room**: a generic prayer room for any religion (airport, mall, office). **musalla** keeps its meaning (a Muslim prayer room) and is relabelled "Musalla".
- Categories get a **filter group**, so "Mosques & Musallas" is one chip over two categories, set in data.
- **Opening hours** become structured per weekday, so "Open now" and "Closes 22:00" can be computed. A free-text hours note stays for exceptions.
- **Jumu'ah** times (one or more) for masjid and musalla.
- **Manual prayer times**: a masjid may enter its own times. They replace the calculated ones (calculation comes in a later change).
- **Ownership** for masjids: `waqf` or `owned`, nothing else.
- **Nearest station** text (e.g. "Itaewon Station, exit 3"), per language.
- New offer **quran-copies** ("Qur'an available").
- Importer, validator, sample data, seed and the place data sheet columns follow.

Out of scope: any screen, prayer-time calculation, Qibla, share, saved places, visitor login (decided: no visitor login before Ramadan).

## Capabilities

### New Capabilities
- `place-data`: what a place record holds and the rules it must satisfy.

### Modified Capabilities
None (no specs are archived yet).

## Impact

- One new Supabase migration; existing rows keep working (new columns are optional, old `hours` text moves to the hours note).
- `src/data/places.ts`, `src/lib/directory.ts`, `validate.ts`, `importPlaces.ts`, `scripts/gen-seed.ts`, `supabase/seed.sql`, `docs/sample-places.csv`.
- Byungchan's sheet gains columns: `hours` (new format), `hours_note_en`, `jumuah`, `ownership`, `station_en`, `station_ko`.

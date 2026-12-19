# Design

## Context

Decisions from Dito, 17 Dec 2026: the app is called Masjido; no visitor login before Ramadan; prayer times are calculated, and a masjid may type its own; "prayer room" means a multi-faith room; ownership is waqf or owned. See `docs/decisions/010-phase-1-product-choices.md`.

## Goals / Non-Goals

**Goals:** hold every field the Phase 1 mockups show; keep lists in data; keep the sheet simple to fill by hand.

**Non-Goals:** screens, prayer-time calculation, opening-hours exceptions such as public holidays or Ramadan hours.

## Decisions

| Area | Choice | Why / alternative |
|---|---|---|
| Prayer-room category | New row `prayer-room`, `takes_halal_level = false` | A multi-faith room is not a musalla: no qibla mark or wudu promised. Alternative: a flag on musalla; rejected because the chip and pin differ |
| Chip groups | `categories.filter_group` text (`prayer` for masjid and musalla, else its own id); group labels in a small `filter_groups` list | Chips stay data-driven. Alternative: hardcode the merged chip in the UI; breaks the "lists are data" rule |
| Opening hours | `opening_hours jsonb`: `{ mon: [["09:00","18:00"]], ... }`, `"24h"` for always open, missing day = closed, end before start = past midnight | Small, easy to check, enough for "Open now". Alternative: OSM `opening_hours` syntax; powerful but hard to validate and to type in a sheet |
| Time zone | Always evaluated in Asia/Seoul, not the phone's zone | Tourists' phones often keep their home zone |
| Hours note | `hours_note jsonb {en, ko?}` replaces `hours text` (old text is copied in) | Exceptions stay readable ("closed on Chuseok") |
| Sheet format for hours | `mon-fri 09:00-18:00; sat 10:00-15:00` or `24h`; the importer parses it and reports the line on error | Byungchan types one cell, not 7 |
| Jumu'ah | `jumuah jsonb`: list of `"HH:MM"`, masjid and musalla only | Some masjids hold two khutbahs |
| Manual prayer times | `prayer_times jsonb {fajr?, dhuhr?, asr?, maghrib?, isha?}` as `"HH:MM"`, plus `prayer_times_updated date`; masjid only | Each prayer is optional: unset ones fall back to calculation. The date shows how old the times are |
| Ownership | `ownership text check (ownership in ('waqf','owned'))`, masjid only; labels in i18n | Only two values, fixed by meaning, so a check is enough. Deviation from "lists are rows", noted here |
| Station | `station jsonb {en, ko?}` | Tourists navigate by subway exit |
| Category rules | One trigger checks halal level, Jumu'ah, prayer times and ownership against the category | Same place as the existing halal rule |

## Risks / Trade-offs

- [Fixed manual times go stale as the seasons change] → show "set by the masjid, updated <date>"; later we may store monthly tables.
- [The hours format can't say "first Friday of the month"] → the hours note covers it.
- [Renaming the musalla label changes existing sample rows that are really multi-faith rooms] → move those sample rows to `prayer-room`; real data is not loaded yet.

## Migration Plan

One migration: add columns and the category row, copy `hours` into `hours_note.en`, drop `hours`. Regenerate `seed.sql`. Nothing live depends on `hours` yet.

## Resolved Questions

- Manual prayer times (Dito, 17 Dec): calculation by Masjido is the default; a masjid's own times are an occasional override. They are shown as "the masjid's times" without naming adhan or iqamah.
- Korean labels for musalla and prayer room: Byungchan decides as admin. Labels are data rows, so he can change them in the admin screen without a code change; the migration ships with "무살라" and "기도실" as placeholders.

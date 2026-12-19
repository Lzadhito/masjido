# Place data sheet (short design)

Date: 2026-12-16. Status: approved by Dito.

- **Why:** real places must be collected before mid-January, and collecting by hand takes longest.
- **What:** a Google Sheet Byungchan fills, exported as CSV and loaded with the admin Import button.
- **Once:** it is the initial load only. After that the app is the source of truth.
- **Importer changes:** `verified_date` and `verified_by` columns; blank coordinates are errors; a blank id comes from the English name and area, and a repeated id is an error.
- **Not in the sheet:** photos, masjid community info (added in the admin screen).
- **Columns:** see `docs/place-data-sheet.md` (place-data-v2 added hours, hours note, Jumu'ah, ownership and station).
- **Approaches:** sheet (chosen) · own database first (does not start collection sooner) · scrape public sources (unverified entries).
- **Open:** the database only knows the `seoul` and `busan` regions. Add the others before loading real data.

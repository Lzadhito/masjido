# ADR-003: Place data fields and halal levels (working defaults)

Date: 2026-12-02. Status: **to confirm with Byungchan**.

**Halal levels** (restaurant and mart only; exactly one per place; masjid and musalla have none):
certified, Muslim-owned, Muslim-friendly, pork-free, self-declared.
They live in a separate list (id, English and Korean label, order), so renaming or adding a level is a data edit.

**Place fields:** id, category, name, area, address (English and Korean), region, country, coordinates, phone, hours,
halal level, access notes, last verified (date and verifier), masjid community info (services, contact).

**Language:** English first with Korean fallback to English. Place text is stored per language.

Code: `src/data/places.ts`. The data there is invented sample data for the cp1 preview.

# Admin setup

## First admin (once per database)
Run in the Supabase SQL editor (cloud) or `psql` (local), with the real email:

    insert into public.staff_invites (email, role, display_name) values ('you@example.com', 'admin', 'Your name');

Then open `/admin`, enter that email, and click the link that arrives. Local dev: `admin@example.test`, mail appears at http://127.0.0.1:54324.

## Adding moderators
Admin → Staff → enter email, role, optional place → Invite. Tell them to open `/admin` and request a sign-in link.

## Importing places (CSV)
Admin → Places → "Import places from CSV". Re-importing the same `id` updates that place. Any bad row stops the whole import and is listed with its line number. Example: `docs/sample-places.csv` (invented data).
Columns: `id, category, name_en, name_ko, area_en, area_ko, address_en, address_ko, region, lat, lng, phone, hours, halal, access_notes_en, verified_date, verified_by`.

`lat` and `lng` are required. `verified_date` (YYYY-MM-DD) and `verified_by` go together or are both blank. A blank `id` is made from the English name and area. Importing the same id again overwrites the place, including later edits.
`category`: masjid, musalla, restaurant, mart. `region`: seoul, busan (a row in `regions`). `halal`: certified, muslim-owned, muslim-friendly, pork-free, self-declared (restaurant and mart only).

## Photos
Edit a place → Add photo → Save. Only upload photos you may publish.

## Offers, programs and contacts (masjid and musalla pages)
**Offers** are the facilities and services a place can show, for example "Women's prayer area" or "Traveller stay". Admins manage the list in Admin → Offers; moderators only tick the offers on their own places.
- **Add:** type the English label (required) and the Korean label (optional), tick the place types it applies to, then press "Add offer".
- **Rename:** edit the labels and press Save on that offer. Pages show the new name straight away.
- **Order:** the ↑ and ↓ buttons set the order visitors see.
- **Shown on:** an offer only appears in the place form, and only stays on a place, if the place type is ticked. If a place changes type (for example masjid to musalla), offers that no longer apply are dropped when it is saved.
- **Remove:** hides the offer everywhere. Places lose it from their saved data the next time they are saved.

**Programs and contact links** are for masjids only. In the place form, add each regular program on its own row (English required, Korean optional; ↑ ↓ set the order) and paste the Kakao, WhatsApp, Instagram or website link. Links must start with `https://`; anything else is refused with a message next to the field. Leave a field empty to show nothing.

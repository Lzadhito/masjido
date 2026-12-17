# Halal Map (working name) — Project Brief for Claude Code

## What this is
A phased platform to help Muslims — starting in South Korea — find prayer spaces and halal options.
This repo starts with **Phase 1 only**: a lightweight utility map, modeled on halalmap.org/ko.

Team:
- **Byungchan** — product owner (ConOps, business requirements, PRDs), sources and updates all location data by hand, marketing.
- **Dito** (me, repo owner) — co-lead / PM, owns technical solution (architecture, DB schema, APIs), dev tasks, implementation.
- **Omar** (Sharjah, UAE) — full-stack developer; provides the Nexlok ECP workspace (spec-driven, has MCP for coding agents).

## Positioning — why we exist (from Byungchan, 29 Nov 2026)
halalmap.org/ko is good and getting better, but it's built by non-Muslims and its community side is weak. **Community is our strength.**

- A masjid isn't only a place for salah. It's also a **community center, a shelter for travellers, a place of education, and a venue for events**.
- Byungchan's vision: a platform where Muslims connect, share events, find local communities, use educational resources and support each other. Our value is **the community itself, not just the information**.
- **Wasatiyah (balance):** utility (location) is the *logic*; community is the *emotion*. We are a **Community Utility app**, not just a place finder.
- Byungchan brings the real people: Ramadan QR codes worn on clothing, his social media, the Kakao group.

What this means for building:
- In the UI and the data model, **the masjid is the hub**, not just one pin among the categories. Leave room on the masjid page for its community roles (services, classes, events, contacts).
- Every Phase 1 decision should make Phase 2 (community) easier, never harder.

## Why community, and who it's for (from Byungchan, 29 Nov 2026)
- **Competition:** halalmap.org/ko plus at least two more (e.g. HalalEasy). A plain map is not a differentiator.
- **The core problem is stale information.** A static map can't keep up with how fast things change. Examples: a visitor finds a locked prayer-room door and nobody knows the code or when it opens; a hotel musalla was removed for lack of use, but the app still listed it. A strong community keeps information **fast and accurate** because the developers can't update everything.
- **Two-step strategy:** (1) the map brings recognition and a reason to open the app; (2) events and local Muslims keep people engaged and keep the data fresh.
- **Target users:** **tourists** especially, not only Muslims living in Korea → English must be first-class, not a translation afterthought.
- **Reference model:** 당근 (Daangn / Karrot), a successful local community and used-item marketplace in Korea. Study how it makes hyperlocal trust and community work.
- **Monetization (later, not Phase 1):** Google AdSense (halalmap.org does this, see its /ko/privacy page); tourism and restaurant ads; halal food delivery with a fee; an item marketplace with a fee. Nothing here is built now, but don't design anything that blocks it.

Implications for Phase 1 (proposed, confirm with Byungchan):
- Show **freshness** on every place: "last verified" date and who verified it. This is cheap, and it's what the competitors can't show.
- A one-tap **"report outdated / wrong info"** button for any visitor (no login), routed to the place's moderator.
- Place pages should have room for **practical access notes** (e.g. "door locked, ask at the front desk, open 9–18"), because that is exactly what people complain about.

## Hard deadline
Launch-ready **before Ramadan 2027 (expected to start ~8 Feb 2027)**.
Byungchan will promote via SNS, a ~170-person Korean Muslim Kakao group, and printed QR codes at Seoul Central Masjid.
→ Aim for a usable build by **mid-January 2027** for data entry, testing and QR printing.

## Phase 1 scope (MVP)
Place categories:
1. Masjid
2. Musalla (prayer room)
3. Halal restaurant
4. Halal mart

User-facing:
- Map + list view of places, filter by category
- Place detail: name, category, address, contact, hours, halal status, photos (optional), "open in map app" for directions
- Search by name / area
- "Near me" (geolocation)
- Fast on mobile — most users arrive by scanning a QR code on their phone

Admin-facing:
- Byungchan must be able to add/edit/hide places **without a developer**
- **Community moderators** (from Byungchan, 29 Nov 2026): communities act as moderators who manage the places in their area. They log in, fill in and update place info (location, hours, contact, community details), and can earn incentives for it. Expected scale: roughly **100 communities** at first.
  - Moderator accounts are **invite-only**, not public sign-up
  - Roles: admin (Byungchan/Dito), moderator (scoped to specific places or a region), public visitor (read-only)
  - Edits by moderators may need admin approval at first (see open decision #7)
  - Record who changed what and when (audit trail). This is also the base for incentives later.
- No open public submissions in Phase 1; only invited moderators and admins write data

## Explicitly NOT in Phase 1
Public accounts/login for regular users (moderators and admins are the only logins), reviews, community/events (Phase 2), marketplace (Phase 3), countries other than Korea (Phase 4), third-party integrations (Phase 5).
**But:** don't block these — keep `country`/`region` in the schema, keep place categories data-driven (not hardcoded enums in UI), and keep the data model ready for future user-linked content.

## Technical direction (rebuild, see docs/decisions/009-rebuild-stack.md)
- Solid 2 with `@solidjs/router`, built by Vite. Static single-page app: no SSR, no server of our own.
- Solid 2 is new: **read the current docs (https://docs.solidjs.com), do not write it from Solid 1 memory.**
- Supabase for database, auth, permissions (RLS) and storage. Admin screens are built in this app.
- MapLibre GL with OpenFreeMap tiles. Directions open in Naver / Kakao / Google.
- Tailwind 4. UI behaviour from Kobalte, added when a screen needs it.
- Responsive web app / PWA first. Native app later if needed.
- Deploy static files to Cloudflare; custom domain for the QR codes.

## Design reference
Figma prototype `Masjid-app-kr`:
https://www.figma.com/proto/9IE5qnnPnLpVSEpdJWy5IX/Masjid-app-kr?node-id=103-409
(Claude Code can't read the prototype link directly, and no screenshots have been exported. Use a Figma MCP if one is connected.)

## Open decisions (confirm before building the parts they affect)
1. **Place data fields & halal status levels** — Byungchan to confirm the fields and the halal labels (e.g. certified / Muslim-owned / Muslim-friendly / pork-free / self-declared). This drives the DB schema.
2. **Map provider** — decided for the rebuild: MapLibre for display, deep-link buttons for directions.
3. **Languages** — Tourists are a target, so likely **English first**, then Korean. Also Arabic (RTL)? Malay / Indonesian? Arabic (RTL)? Indonesian / Uzbek / Urdu for migrant workers? Build i18n in from day one regardless.
4. **Where the initial data comes from** — what format is Byungchan's list in now (spreadsheet? notes?) → build an import script.
5. **Repo & accounts ownership** — repo: personal `lzadhito`, ownership passed on later. Still open: domain/hosting accounts.
6. **How much community goes into the pre-Ramadan MVP?** Option A: utility only, with community in Phase 2. Option B (lightweight bridge): masjid pages show community info curated by admins, such as what the masjid offers (traveller stay, classes, iftar, women's area), regular programs and Ramadan events, plus a contact or Kakao/WhatsApp link. Still no user accounts. Confirm with Byungchan.
7. **Moderator trust model** — can moderators publish edits directly, or does an admin approve first? Can a moderator edit any place or only their own community's? (Suggest: approval for new places, direct edits for their own places.)
8. **Incentives** — what do moderators get (badges, leaderboard, public credit on the place page, perks, money)? Not decided. For now just build the contribution tracking (who edited what, when) so any incentive can be added later.
9. **Specs location** — decided (30 Nov 2026): Nexlok ECP, replacing OpenSpec. Not connected yet; until then `openspec/` holds the current drafts. Decision notes stay in `/docs/decisions/`.

## How I want to work
- I'm a senior frontend engineer growing into fullstack: explain backend/infra decisions **conceptually** (why, trade-offs), not line-by-line.
- Use Plan mode for architecture and schema; get my approval before big structural choices.
- Ship a running preview early and keep it deployable — I want to see the product continuously.
- Keep decisions in `/docs/decisions/` (short ADR-style notes) so Byungchan and Omar can follow.

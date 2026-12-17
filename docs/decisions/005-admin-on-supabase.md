# ADR-005: Admin and moderators on Supabase

Date: 2026-12-03. Status: **superseded** by ADR-007 (2026-12-04) for login, invites and photos. The moderator rules and history below still apply.

- **Login:** email magic link. No passwords. Signing up alone grants nothing.
- **Invite-only without an Edge Function:** an admin records an invite (`staff_invites`: email, role, places). The person opens `/admin`, requests a link, and on first sign-in `claim_invite()` turns the invite into a staff row. No secret key leaves the database, nothing server-side to host. Trade-off: the app does not send the invite email itself; the admin tells them to sign in (a mail provider or Kakao message can be added later).
- **First admin:** insert one row in `staff_invites` by hand (see `docs/admin-setup.md`). Local dev seeds `admin@example.test`.
- **Moderator rules in the database:** edit assigned places directly; new places are inserted hidden and pending and auto-linked; only admins hide, show or approve (trigger `guard_moderator_update`). Reports are visible to the place's moderators and admins.
- **History:** database triggers (places, lists, reports); the admin UI shows per-place history and can revert an edit by writing old values back.
- **Photos:** public bucket `place-photos`, 2 MB, images only; staff write under `<place id>/`, moderators only for their places. The browser resizes to 1280px and re-encodes as JPEG, which drops EXIF location data.
- **Not done:** sending invite emails, tap-on-map or address lookup for coordinates, admin screens in Korean, per-region moderator scope.

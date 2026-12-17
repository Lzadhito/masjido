begin;
select plan(13);

insert into auth.users (id, instance_id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mod@test.local'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'invited@test.local'),
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'stranger@test.local');
insert into public.staff (id, role, display_name) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin', 'Admin'),
  ('00000000-0000-0000-0000-0000000000b1', 'moderator', 'Mod');
insert into public.place_moderators values ('00000000-0000-0000-0000-0000000000b1', 'seoul-central-masjid');
insert into public.staff_invites (email, role, place_ids) values ('invited@test.local', 'moderator', array['busan-fatah-masjid']);
insert into public.reports (id, place_id, device_token) values ('00000000-0000-0000-0000-0000000000f1', 'seoul-central-masjid', 'd');

set local role authenticated;

-- Moderator.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
select throws_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng, published, pending)
  values ('m-live', 'masjid', 'seoul', '{"en":"M"}', '{"en":"M"}', '{"en":"M"}', 37.5, 127, true, false)$$, '42501', null, 'moderator cannot create a live place');
select lives_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng, published, pending)
  values ('m-new', 'masjid', 'seoul', '{"en":"M"}', '{"en":"M"}', '{"en":"M"}', 37.5, 127, false, true)$$, 'moderator creates a pending hidden place');
select is((select count(*)::int from public.places where id = 'm-new'), 1, 'creator is linked and can see it');
select lives_ok($$update public.places set hours = '10:00' where id = 'm-new'$$, 'moderator edits own new place');
select throws_ok($$update public.places set published = true, pending = false where id = 'm-new'$$, 'P0001', 'only admins can hide, show or approve places', 'moderator cannot approve');
select throws_ok($$update public.places set published = false where id = 'seoul-central-masjid'$$, 'P0001', 'only admins can hide, show or approve places', 'moderator cannot hide');
select throws_ok($$insert into public.staff_invites (email, role) values ('x@test.local', 'admin')$$, '42501', null, 'moderator cannot invite');
select is((select count(*)::int from public.reports), 1, 'moderator sees reports for own places only');

-- Invite flow.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated","email":"stranger@test.local"}', true);
select is(public.claim_invite(), null, 'user without invite gets nothing');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated","email":"Invited@test.local"}', true);
select is(public.claim_invite(), 'moderator', 'invited user claims the moderator role');
select is((select count(*)::int from public.place_moderators where staff_id = '00000000-0000-0000-0000-0000000000c1' and place_id = 'busan-fatah-masjid'), 1, 'assigned place is linked');

-- Admin approves and resolves a report; both are recorded.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
select lives_ok($$update public.places set published = true, pending = false where id = 'm-new'$$, 'admin approves');
update public.reports set status = 'done' where id = '00000000-0000-0000-0000-0000000000f1';
select is((select count(*)::int from public.audit_log where table_name = 'reports' and actor = '00000000-0000-0000-0000-0000000000a1'), 1, 'report resolution is recorded with the admin');

select * from finish();
rollback;

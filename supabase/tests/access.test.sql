begin;
select plan(30);

-- Fixtures: one admin, one moderator linked to one place, one signed-up user with no staff row.
insert into auth.users (id, instance_id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mod@test.local'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'user@test.local');
insert into public.staff (id, role, display_name) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin', 'Admin'),
  ('00000000-0000-0000-0000-0000000000b1', 'moderator', 'Mod');
insert into public.place_moderators values
  ('00000000-0000-0000-0000-0000000000b1', 'seoul-central-masjid');
insert into public.places (id, category_id, region_id, name, area, address, lat, lng, published)
  values ('hidden-test', 'masjid', 'seoul', '{"en":"H"}', '{"en":"H"}', '{"en":"H"}', 37.5, 127.0, false);

-- RLS is on everywhere.
select is((select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity), 0, 'every public table has RLS');

-- Data rules.
select throws_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng, halal_level_id)
  values ('x1', 'masjid', 'seoul', '{"en":"X"}', '{"en":"X"}', '{"en":"X"}', 37.5, 127.0, 'certified')$$,
  'halal level not allowed for this category', 'halal level rejected on a masjid');
select lives_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng)
  values ('x2', 'restaurant', 'seoul', '{"en":"X"}', '{"en":"X"}', '{"en":"X"}', 37.5, 127.0)$$, 'restaurant without a level is allowed');
select throws_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng)
  values ('x3', 'masjid', 'seoul', '{"ko":"X"}', '{"en":"X"}', '{"en":"X"}', 37.5, 127.0)$$, '23514', null, 'English name is required');
select throws_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng)
  values ('x4', 'masjid', null, '{"en":"X"}', '{"en":"X"}', '{"en":"X"}', 37.5, 127.0)$$, '23502', null, 'region is required');
select throws_ok($$delete from public.categories where id = 'masjid'$$, '23503', null, 'category in use cannot be deleted');

-- Visitor (anon).
set local role anon;
select is((select count(*)::int from public.places), 41, 'visitor sees published places only (40 seeded + 1 test)');
select is((select count(*)::int from public.places where id = 'hidden-test'), 0, 'visitor cannot see a hidden place');
select is((select count(*)::int from public.categories), 5, 'visitor reads categories');
select lives_ok($$update public.places set phone = 'visitor-edit'$$, 'visitor update attempt runs but touches nothing');
select throws_ok($$insert into public.categories (id, label) values ('z', '{"en":"Z"}')$$, '42501', null, 'visitor cannot write lists');
select throws_ok($$select * from public.reports$$, '42501', null, 'visitor cannot read reports');
select throws_ok($$select * from public.audit_log$$, '42501', null, 'visitor cannot read history');
select throws_ok($$insert into public.reports (place_id, device_token) values ('seoul-central-masjid', 'd')$$, '42501', null, 'visitor cannot insert reports directly');

-- Report intake.
select lives_ok($$select public.submit_report('seoul-central-masjid', 'door locked', 'dev1')$$, 'visitor can submit a report');
select throws_ok($$select public.submit_report('hidden-test', 'x', 'dev1')$$, 'P0001', 'place_not_found', 'report for hidden place rejected');
select throws_ok($$select public.submit_report('seoul-central-masjid', repeat('a', 501), 'dev1')$$, 'P0001', 'note_too_long', 'overlong note rejected');
select lives_ok($$select public.submit_report('seoul-central-masjid', 'again', 'dev1'); select public.submit_report('seoul-central-masjid', 'again', 'dev1')$$, 'up to 3 per device per day');
select throws_ok($$select public.submit_report('seoul-central-masjid', 'again', 'dev1')$$, 'P0001', 'rate_limited', 'fourth report refused');

-- Signed-in user without a staff record has visitor rights only.
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}', true);
select throws_ok($$insert into public.staff (id, role, display_name) values ('00000000-0000-0000-0000-0000000000c1', 'admin', 'Me')$$, '42501', null, 'self sign-up cannot become staff');

-- Moderator.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
select lives_ok($$update public.places set phone = '09:00' where id = 'seoul-central-masjid'$$, 'moderator edits own place');
select is((select count(*)::int from public.audit_log where table_name = 'places' and row_id = 'seoul-central-masjid' and actor = '00000000-0000-0000-0000-0000000000b1'), 1, 'edit is recorded with the moderator');
select lives_ok($$update public.places set phone = 'mod-edit' where id = 'busan-fatah-masjid'$$, 'moderator edit of another place runs but touches nothing');
select lives_ok($$update public.staff set role = 'admin' where id = '00000000-0000-0000-0000-0000000000b1'$$, 'moderator self-promotion runs but touches nothing');

select throws_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng)
  values ('mod-new', 'masjid', 'seoul', '{"en":"X"}', '{"en":"X"}', '{"en":"X"}', 37.5, 127.0)$$, '42501', null, 'moderator cannot create places');

-- Admin.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
select is((select count(*)::int from public.places where phone in ('visitor-edit', 'mod-edit')), 0, 'visitor and out-of-scope edits changed nothing');
select is((select role from public.staff where id = '00000000-0000-0000-0000-0000000000b1'), 'moderator', 'moderator role unchanged');
select lives_ok($$update public.places set published = false where id = 'dongdaemun-masjid'$$, 'admin can hide a place');
select is((select count(*)::int from public.audit_log where action = 'UPDATE' and row_id = 'dongdaemun-masjid'), 1, 'admin can read history');

select throws_ok($$delete from public.audit_log$$, '42501', null, 'admin cannot delete history');

select * from finish();
rollback;

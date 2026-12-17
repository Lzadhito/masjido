begin;
select plan(21);

insert into auth.users (id, instance_id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mod@test.local');
insert into public.staff (id, role, display_name) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin', 'Admin'),
  ('00000000-0000-0000-0000-0000000000b1', 'moderator', 'Mod');
insert into public.place_moderators values ('00000000-0000-0000-0000-0000000000b1', 'seoul-central-masjid');

-- Masjid-only fields would block the category switches below (place-data-v2 rejects them on a musalla).
update public.places set prayer_times = null, prayer_times_updated = null, ownership = null where id = 'seoul-central-masjid';

-- Place trigger: unknown offers, misfit offers, repeats and order.
update public.places set community = '{"offers":["parking","traveller-stay","nope","parking","womens-area"]}'
  where id = 'seoul-central-masjid';
select is(
  (select community->'offers' from public.places where id = 'seoul-central-masjid'),
  '["traveller-stay","womens-area","parking"]'::jsonb,
  'unknown id dropped, duplicates removed, list order kept');
update public.places set category_id = 'musalla' where id = 'seoul-central-masjid';
select is(
  (select community->'offers' from public.places where id = 'seoul-central-masjid'),
  '["womens-area","parking"]'::jsonb,
  'masjid-only offer dropped when the place becomes a musalla');
update public.places set category_id = 'masjid' where id = 'seoul-central-masjid';
update public.places set community = '{"offers":"not-a-list"}' where id = 'seoul-central-masjid';
select is((select community->'offers' from public.places where id = 'seoul-central-masjid'), '[]'::jsonb,
  'a non-array offers value becomes an empty list');
update public.places set community = '{"programs":[{"en":"Sunday school"}]}' where id = 'seoul-central-masjid';
select is((select community from public.places where id = 'seoul-central-masjid'), '{"programs":[{"en":"Sunday school"}]}'::jsonb,
  'community without offers is left untouched');
select lives_ok($$update public.places set community = null where id = 'seoul-central-masjid'$$, 'null community allowed');

-- Programs and contacts: masjid only, https links only.
update public.places set community = '{"programs":[{"en":"Sunday school"},{"ko":"x"},{"en":""}],"contacts":{"kakao":"https://open.kakao.com/o/a","evil":"https://x.test","web":"https://example.com/a?b=1"}}'
  where id = 'seoul-central-masjid';
select is((select community->'programs' from public.places where id = 'seoul-central-masjid'), '[{"en":"Sunday school"}]'::jsonb,
  'programs without an English text are dropped');
select is((select community->'contacts' from public.places where id = 'seoul-central-masjid'),
  '{"kakao":"https://open.kakao.com/o/a","web":"https://example.com/a?b=1"}'::jsonb,
  'unknown contact types are dropped, https links kept');
select throws_ok($$update public.places set community = '{"contacts":{"kakao":"javascript:alert(1)"}}' where id = 'seoul-central-masjid'$$,
  '23514', null, 'javascript: link rejected');
select throws_ok($$update public.places set community = '{"contacts":{"kakao":"kakao group"}}' where id = 'seoul-central-masjid'$$,
  '23514', null, 'plain text link rejected');
select throws_ok($$update public.places set community = '{"contacts":{"web":"http://example.com"}}' where id = 'seoul-central-masjid'$$,
  '23514', null, 'http (not https) link rejected');
select throws_ok($$update public.places set community = '{"contacts":{"web":"https://a b"}}' where id = 'seoul-central-masjid'$$,
  '23514', null, 'link with a space rejected');
update public.places set community = '{"offers":["wudu"],"programs":[{"en":"Class"}],"contacts":{"web":"https://example.com"}}' where id = 'hongdae-musalla';
select is((select community from public.places where id = 'hongdae-musalla'), '{"offers":["wudu"]}'::jsonb,
  'a musalla keeps offers but loses programs and contacts');
update public.places set category_id = 'musalla' where id = 'seoul-central-masjid';
select is((select community from public.places where id = 'seoul-central-masjid'), '{}'::jsonb,
  'programs and contacts are cleared when a masjid becomes a musalla');
update public.places set category_id = 'masjid' where id = 'seoul-central-masjid';

-- Moderator: reads, edits own place, cannot touch the list.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
select is((select count(*)::int from public.offers), 9, 'moderator reads the list');
select lives_ok($$update public.places set community = '{"offers":["wudu"]}' where id = 'seoul-central-masjid'$$, 'moderator ticks an offer on own place');
select is((select community->'offers' from public.places where id = 'seoul-central-masjid'), '["wudu"]'::jsonb, 'saved');
select throws_ok($$insert into public.offers (id, label) values ('x', '{"en":"X"}')$$, '42501', null, 'moderator cannot add an offer');
select lives_ok($$update public.offers set label = '{"en":"Renamed"}' where id = 'wudu'$$, 'moderator update of an offer runs but touches nothing');
select is((select label->>'en' from public.offers where id = 'wudu'), 'Wudu facilities', 'the offer is unchanged');

-- Admin: manages the list, history records it, English label required.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
insert into public.offers (id, label, sort, categories) values ('library', '{"en":"Library"}', 9, '{masjid}');
select is((select count(*)::int from public.audit_log where table_name = 'offers' and row_id = 'library' and action = 'INSERT'
  and actor = '00000000-0000-0000-0000-0000000000a1'), 1, 'admin change to the list is in history');
select throws_ok($$insert into public.offers (id, label) values ('bad', '{"ko":"x"}')$$, '23514', null, 'English label is required');

select * from finish();
rollback;

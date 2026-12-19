begin;
select plan(24);

-- Lists: prayer room is its own category; masjid and musalla share the "prayer" chip.
select is((select label from public.categories where id = 'musalla'), '{"en":"Musalla","ko":"무살라"}'::jsonb, 'musalla is labelled Musalla');
select is((select label->>'en' from public.categories where id = 'prayer-room'), 'Prayer room', 'prayer-room category exists');
select is((select takes_halal_level from public.categories where id = 'prayer-room'), false, 'prayer room takes no halal level');
select is(
  (select array_agg(id order by sort) from public.categories where filter_group = 'prayer'),
  '{masjid,musalla}'::text[], 'Mosques & Musallas covers masjid and musalla');
select is((select label->>'en' from public.filter_groups where id = 'prayer'), 'Mosques & Musallas', 'group label');
select is(
  (select categories from public.offers where id = 'quran-copies'), '{masjid,musalla}'::text[],
  'quran-copies applies to masjid and musalla only');

-- Prayer room: stored, no halal level.
select lives_ok($$insert into public.places (id, category_id, region_id, name, area, address, lat, lng)
  values ('airport-room', 'prayer-room', 'seoul', '{"en":"Airport prayer room"}', '{"en":"A"}', '{"en":"B"}', 37.45, 126.44)$$,
  'airport multi-faith room saved as prayer-room');
select throws_ok($$update public.places set halal_level_id = 'certified' where id = 'airport-room'$$,
  'halal level not allowed for this category', 'prayer room rejects a halal level');

-- Opening hours.
select lives_ok($$update public.places set opening_hours = '{"fri":[["18:00","02:00"]],"sat":[["10:00","24:00"]]}' where id = 'airport-room'$$,
  'hours past midnight and to 24:00 accepted');
select lives_ok($$update public.places set opening_hours = '"24h"' where id = 'airport-room'$$, '24h accepted');
select throws_ok($$update public.places set opening_hours = '{"fri":[["9:00","18:00"]]}' where id = 'airport-room'$$,
  '23514', null, 'badly written time rejected');
select throws_ok($$update public.places set opening_hours = '{"funday":[["09:00","18:00"]]}' where id = 'airport-room'$$,
  '23514', null, 'unknown day rejected');
select throws_ok($$update public.places set opening_hours = '"always"' where id = 'airport-room'$$,
  '23514', null, 'free text in opening hours rejected');
select throws_ok($$update public.places set hours_note = '{"ko":"추석 휴무"}' where id = 'airport-room'$$,
  '23514', null, 'hours note needs English');

-- Jumu'ah.
select lives_ok($$update public.places set jumuah = '["13:00","14:30"]' where id = 'seoul-central-masjid'$$, 'two khutbahs saved');
select is((select jumuah from public.places where id = 'seoul-central-masjid'), '["13:00","14:30"]'::jsonb, 'both times kept in order');
select throws_ok($$update public.places set jumuah = '["13:00"]' where id = 'itaewon-kebab'$$,
  '23514', 'Jumu''ah only applies to masjid and musalla', 'restaurant with Jumu''ah rejected');
select throws_ok($$update public.places set jumuah = '["13:00"]' where id = 'airport-room'$$,
  '23514', 'Jumu''ah only applies to masjid and musalla', 'prayer room with Jumu''ah rejected');

-- The masjid's own prayer times.
select lives_ok($$update public.places set prayer_times = '{"isha":"20:30"}', prayer_times_updated = '2026-12-01' where id = 'busan-fatah-masjid'$$,
  'partial override saved');
select throws_ok($$update public.places set prayer_times = '{"fajr":"25:00"}' where id = 'busan-fatah-masjid'$$,
  '23514', 'Use HH:MM, 00:00 to 23:59', '25:00 rejected');
select throws_ok($$update public.places set prayer_times = '{"isha":"20:30"}' where id = 'hongdae-musalla'$$,
  '23514', null, 'prayer times on a musalla rejected');

-- Ownership.
select lives_ok($$update public.places set ownership = 'owned' where id = 'busan-fatah-masjid'$$, 'owned building saved');
select throws_ok($$update public.places set ownership = 'rented' where id = 'busan-fatah-masjid'$$,
  '23514', null, 'unknown ownership rejected');
select throws_ok($$update public.places set ownership = 'waqf' where id = 'hongdae-musalla'$$,
  '23514', null, 'ownership on a musalla rejected');

select * from finish();
rollback;

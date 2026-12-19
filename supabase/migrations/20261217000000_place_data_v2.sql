-- place-data-v2 (openspec/changes/place-data-v2): prayer-room category, filter groups, structured hours,
-- Jumu'ah, the masjid's own prayer times, ownership, nearest station, and the quran-copies offer.

-- ---- Filter groups -------------------------------------------------------
-- A chip on Explore covers one group; masjid and musalla share "prayer". Lists are rows, so labels change
-- without a code change. Everyone reads, admins write, every change is in history.
create table public.filter_groups (
  id text primary key,
  label jsonb not null check (coalesce(label->>'en', '') <> ''),
  sort int not null default 0
);
alter table public.filter_groups enable row level security;
create policy lists_read on public.filter_groups for select using (true);
create policy lists_admin on public.filter_groups for all using (public.is_admin()) with check (public.is_admin());
create trigger audit after insert or update or delete on public.filter_groups
  for each row execute function public.write_audit();

insert into public.filter_groups (id, label, sort) values
  ('prayer',      '{"en":"Mosques & Musallas","ko":"모스크·무살라"}', 1),
  ('prayer-room', '{"en":"Prayer rooms","ko":"기도실"}', 2),
  ('restaurant',  '{"en":"Restaurants","ko":"식당"}', 3),
  ('mart',        '{"en":"Marts","ko":"마트"}', 4);

-- ---- Categories ----------------------------------------------------------
-- Category rows come from seed.sql (or were typed by an admin), so existing rows are updated in place here.
alter table public.categories add column filter_group text references public.filter_groups (id);
-- A category an admin added by hand gets a chip of its own.
insert into public.filter_groups (id, label, sort)
select id, label, 10 + sort from public.categories where id not in ('masjid', 'musalla')
on conflict (id) do nothing;
update public.categories set filter_group = case when id in ('masjid', 'musalla') then 'prayer' else id end;
alter table public.categories alter column filter_group set not null;

-- Korean labels are placeholders; Byungchan decides them in the admin screen.
update public.categories set label = '{"en":"Musalla","ko":"무살라"}' where id = 'musalla';
update public.categories set sort = sort + 1 where sort >= 3;
-- A multi-faith room (airport, mall, office): no qibla mark or wudu promised, no halal level.
insert into public.categories (id, label, sort, color, takes_halal_level, filter_group)
select 'prayer-room', '{"en":"Prayer room","ko":"기도실"}', 3, '#0369a1', false, 'prayer-room'
where exists (select 1 from public.categories)
on conflict (id) do nothing;

-- ---- Places --------------------------------------------------------------
alter table public.places
  add column opening_hours jsonb,
  add column hours_note jsonb check (hours_note is null or coalesce(hours_note->>'en', '') <> ''),
  add column jumuah jsonb,
  add column prayer_times jsonb,
  add column prayer_times_updated date,
  add column ownership text check (ownership in ('waqf', 'owned')),
  add column station jsonb check (station is null or coalesce(station->>'en', '') <> '');

-- Old free text becomes the English hours note. A data migration, not an edit by a person: no history row.
alter table public.places disable trigger audit;
update public.places set hours_note = jsonb_build_object('en', hours) where coalesce(trim(hours), '') <> '';
alter table public.places enable trigger audit;
alter table public.places drop column hours;

-- "HH:MM" from 00:00 to 23:59; with allow_24, "24:00" too (the end of an opening range).
create function public.is_hhmm(t text, allow_24 boolean default false) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(t ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or (allow_24 and t = '24:00'), false)
$$;

-- opening_hours: "24h", or { mon: [["09:00","18:00"], ...], ... }; a missing day is closed.
create function public.is_opening_hours(h jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare d record; r jsonb;
begin
  if h is null or h = '"24h"'::jsonb then return true; end if;
  if jsonb_typeof(h) <> 'object' then return false; end if;
  for d in select * from jsonb_each(h) loop
    if d.key not in ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun') or jsonb_typeof(d.value) <> 'array' then
      return false;
    end if;
    for r in select * from jsonb_array_elements(d.value) loop
      if jsonb_typeof(r) <> 'array' or jsonb_array_length(r) <> 2
        or not public.is_hhmm(r->>0) or not public.is_hhmm(r->>1, true) or r->>0 = r->>1 then
        return false;
      end if;
    end loop;
  end loop;
  return true;
end $$;

-- One rule set per category, replacing the halal-only trigger. Fields that don't fit the category are
-- rejected (not dropped), so a wrong sheet row or form fails loudly.
drop trigger places_halal_rule on public.places;
drop function public.check_halal_level();

create function public.check_place_fields() returns trigger
language plpgsql set search_path = '' as $$
declare k text; t text;
begin
  if new.halal_level_id is not null and not exists (
    select 1 from public.categories c where c.id = new.category_id and c.takes_halal_level
  ) then
    raise exception 'halal level not allowed for this category';
  end if;

  if not public.is_opening_hours(new.opening_hours) then
    raise exception 'opening hours must be "24h" or {"mon": [["09:00","18:00"]], ...}' using errcode = 'check_violation';
  end if;

  if new.jumuah is not null then
    if new.category_id not in ('masjid', 'musalla') then
      raise exception 'Jumu''ah only applies to masjid and musalla' using errcode = 'check_violation';
    end if;
    if jsonb_typeof(new.jumuah) <> 'array' then
      raise exception 'Jumu''ah must be a list of times' using errcode = 'check_violation';
    end if;
    for t in select jsonb_array_elements_text(new.jumuah) loop
      if not public.is_hhmm(t) then
        raise exception 'Use HH:MM, 00:00 to 23:59' using errcode = 'check_violation';
      end if;
    end loop;
  end if;

  if (new.prayer_times is not null or new.prayer_times_updated is not null) and new.category_id <> 'masjid' then
    raise exception 'prayer times only apply to masjids' using errcode = 'check_violation';
  end if;
  if new.prayer_times is not null then
    if jsonb_typeof(new.prayer_times) <> 'object' then
      raise exception 'prayer times must be {"fajr": "05:30", ...}' using errcode = 'check_violation';
    end if;
    for k in select jsonb_object_keys(new.prayer_times) loop
      if k not in ('fajr', 'dhuhr', 'asr', 'maghrib', 'isha') then
        raise exception 'unknown prayer %', k using errcode = 'check_violation';
      end if;
      if jsonb_typeof(new.prayer_times->k) <> 'string' or not public.is_hhmm(new.prayer_times->>k) then
        raise exception 'Use HH:MM, 00:00 to 23:59' using errcode = 'check_violation';
      end if;
    end loop;
  end if;

  if new.ownership is not null and new.category_id <> 'masjid' then
    raise exception 'ownership only applies to masjids' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger places_category_rule before insert or update on public.places
  for each row execute function public.check_place_fields();

-- ---- Offers --------------------------------------------------------------
insert into public.offers (id, label, sort, categories) values
  ('quran-copies', '{"en":"Qur''an available","ko":"꾸란 비치"}', 9, '{masjid,musalla}');

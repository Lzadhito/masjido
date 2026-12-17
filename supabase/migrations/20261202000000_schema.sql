-- cp4: data model. Lists are rows, never enums, so they change without a code change.
create extension if not exists postgis with schema extensions;

create table public.categories (
  id text primary key,
  label jsonb not null check (coalesce(label->>'en', '') <> ''),
  sort int not null default 0,
  color text,
  -- Data-driven halal rule: only categories flagged here may carry a halal level.
  takes_halal_level boolean not null default false
);

create table public.halal_levels (
  id text primary key,
  label jsonb not null check (coalesce(label->>'en', '') <> ''),
  sort int not null default 0
);

create table public.regions (
  id text primary key,
  country text not null default 'KR',
  label jsonb not null check (coalesce(label->>'en', '') <> ''),
  sort int not null default 0
);

create table public.places (
  id text primary key,
  category_id text not null references public.categories (id),
  region_id text not null references public.regions (id),
  name jsonb not null check (coalesce(name->>'en', '') <> ''),
  area jsonb not null check (coalesce(area->>'en', '') <> ''),
  address jsonb not null check (coalesce(address->>'en', '') <> ''),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  location extensions.geography(Point, 4326)
    generated always as (extensions.st_point(lng, lat)::extensions.geography) stored,
  phone text,
  hours text,
  halal_level_id text references public.halal_levels (id),
  access_notes jsonb,
  verified_at date,
  -- Display name shown publicly; the real actor is in audit_log.
  verified_by_name text,
  community jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index places_location_idx on public.places using gist (location);
create index places_category_idx on public.places (category_id);

create function public.check_halal_level() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.halal_level_id is not null and not exists (
    select 1 from public.categories c where c.id = new.category_id and c.takes_halal_level
  ) then
    raise exception 'halal level not allowed for this category';
  end if;
  return new;
end $$;
create trigger places_halal_rule before insert or update on public.places
  for each row execute function public.check_halal_level();

create table public.staff (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'moderator')),
  display_name text not null
);

create table public.place_moderators (
  staff_id uuid not null references public.staff (id) on delete cascade,
  place_id text not null references public.places (id) on delete cascade on update cascade,
  primary key (staff_id, place_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  place_id text not null references public.places (id) on delete cascade,
  note text check (char_length(note) <= 500),
  device_token text not null check (char_length(device_token) <= 64),
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);
create index reports_place_idx on public.reports (place_id, created_at);

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  table_name text not null,
  row_id text,
  action text not null,
  old jsonb,
  new jsonb
);
create index audit_log_row_idx on public.audit_log (table_name, row_id);

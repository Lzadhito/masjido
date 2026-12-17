-- cp8: offers list (what a masjid or musalla offers) and the new shape of places.community.
--
-- places.community = { offers: [offer ids], programs: [{en, ko?}], contacts: {kakao?, whatsapp?, instagram?, web?} }
-- Offers are a list like halal_levels: everyone reads, admins write, every change is in history.

create table public.offers (
  id text primary key,
  label jsonb not null check (coalesce(label->>'en', '') <> ''),
  sort int not null default 0,
  -- Category ids the offer applies to. No foreign key on an array; the places trigger checks the fit.
  categories text[] not null default '{}'
);

alter table public.offers enable row level security;
create policy lists_read on public.offers for select using (true);
create policy lists_admin on public.offers for all using (public.is_admin()) with check (public.is_admin());

create trigger audit after insert or update or delete on public.offers
  for each row execute function public.write_audit();

-- Draft list, to be confirmed with Byungchan in feedback round A.
insert into public.offers (id, label, sort, categories) values
  ('traveller-stay',   '{"en":"Traveller stay","ko":"여행자 숙박"}', 1, '{masjid}'),
  ('womens-area',      '{"en":"Women''s prayer area","ko":"여성 기도 공간"}', 2, '{masjid,musalla}'),
  ('wudu',             '{"en":"Wudu facilities","ko":"우두(세정) 시설"}', 3, '{masjid,musalla}'),
  ('classes-kids',     '{"en":"Classes for kids","ko":"어린이 수업"}', 4, '{masjid}'),
  ('classes-adults',   '{"en":"Classes for adults","ko":"성인 수업"}', 5, '{masjid}'),
  ('friday-khutbah-en','{"en":"Friday khutbah in English","ko":"영어 금요 설교"}', 6, '{masjid}'),
  ('parking',          '{"en":"Parking","ko":"주차"}', 7, '{masjid,musalla}'),
  ('iftar',            '{"en":"Iftar","ko":"이프타르"}', 8, '{masjid}');

-- Convert the old shape { services: [{en,ko}], contact } to { programs, contacts: {web} }.
-- Not written to history: it is a data migration, not an edit by a person.
alter table public.places disable trigger audit;
update public.places
set community = jsonb_strip_nulls(jsonb_build_object(
  'offers', '[]'::jsonb,
  'programs', coalesce(community->'services', '[]'::jsonb),
  'contacts', case when community ? 'contact' then jsonb_build_object('web', community->'contact') end
))
where community ? 'services' or community ? 'contact';
alter table public.places enable trigger audit;

-- A place keeps only offers that exist and apply to its category, in list order, without repeats.
-- Programs and contacts belong to masjids only; contact links must be https URLs.
-- Offers are public rows, so this runs with the caller's rights.
create function public.normalize_community() returns trigger
language plpgsql set search_path = '' as $$
declare bad text;
begin
  if new.community is null then return new; end if;
  if new.community ? 'offers' then
    new.community := jsonb_set(new.community, '{offers}', coalesce((
      select jsonb_agg(o.id order by o.sort, o.id)
      from public.offers o
      where new.category_id = any (o.categories)
        and o.id in (
          select jsonb_array_elements_text(
            case when jsonb_typeof(new.community->'offers') = 'array' then new.community->'offers' else '[]'::jsonb end
          )
        )
    ), '[]'::jsonb));
  end if;

  if new.category_id <> 'masjid' then
    new.community := new.community - 'programs' - 'contacts';
    return new;
  end if;

  if new.community ? 'programs' then
    new.community := jsonb_set(new.community, '{programs}', case
      when jsonb_typeof(new.community->'programs') = 'array' then coalesce((
        select jsonb_agg(x) from jsonb_array_elements(new.community->'programs') x
        where coalesce(x->>'en', '') <> ''
      ), '[]'::jsonb)
      else '[]'::jsonb end);
  end if;

  if new.community ? 'contacts' then
    if jsonb_typeof(new.community->'contacts') <> 'object' then
      new.community := new.community - 'contacts';
    else
      select e.key into bad from jsonb_each(new.community->'contacts') e
      where e.key in ('kakao', 'whatsapp', 'instagram', 'web')
        and (jsonb_typeof(e.value) <> 'string' or (e.value #>> '{}') !~ '^https://[^[:space:]]+$')
      limit 1;
      if bad is not null then
        raise exception 'contact links must be https URLs (%)', bad using errcode = 'check_violation';
      end if;
      new.community := jsonb_set(new.community, '{contacts}', coalesce((
        select jsonb_object_agg(e.key, e.value) from jsonb_each(new.community->'contacts') e
        where e.key in ('kakao', 'whatsapp', 'instagram', 'web')
      ), '{}'::jsonb));
    end if;
  end if;
  return new;
end $$;
create trigger places_community_rule before insert or update on public.places
  for each row execute function public.normalize_community();

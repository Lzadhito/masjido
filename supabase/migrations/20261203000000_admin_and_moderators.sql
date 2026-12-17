-- cp5/cp6: staff invites, moderator approval flow, photos, report history.

alter table public.places
  add column pending boolean not null default false,
  add column photos text[] not null default '{}';

-- ---- Invite-only staff ---------------------------------------------------
-- An admin records an invite; the person then signs in with a magic link and calls claim_invite().
-- Signing up alone grants nothing: no invite, no staff row, no write access.
create table public.staff_invites (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('admin', 'moderator')),
  display_name text,
  place_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.staff_invites enable row level security;
create policy invites_admin on public.staff_invites for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.staff_invites from anon;

create function public.claim_invite() returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  mail text := lower((select auth.jwt()) ->> 'email');
  inv public.staff_invites;
  r text;
begin
  if uid is null then return null; end if;
  select role into r from public.staff where id = uid;
  if r is not null then return r; end if;
  select * into inv from public.staff_invites where email = mail;
  if not found then return null; end if;
  insert into public.staff (id, role, display_name)
  values (uid, inv.role, coalesce(nullif(inv.display_name, ''), split_part(mail, '@', 1)));
  insert into public.place_moderators (staff_id, place_id)
  select uid, p.id from public.places p where p.id = any (inv.place_ids);
  delete from public.staff_invites where email = mail;
  return inv.role;
end $$;
revoke execute on function public.claim_invite() from public, anon;
grant execute on function public.claim_invite() to authenticated;

-- ---- Moderator rules -----------------------------------------------------
-- New places from moderators start hidden and pending; the creator is linked automatically.
create policy places_moderator_insert on public.places for insert
  with check (public.is_staff() and published = false and pending = true);

create function public.link_creator() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() and public.is_staff() then
    insert into public.place_moderators (staff_id, place_id) values ((select auth.uid()), new.id)
    on conflict do nothing;
  end if;
  return null;
end $$;
create trigger places_link_creator after insert on public.places
  for each row execute function public.link_creator();

-- Moderators cannot hide, show, approve or re-key a place.
create function public.guard_moderator_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() and (
    new.id is distinct from old.id
    or new.published is distinct from old.published
    or new.pending is distinct from old.pending
  ) then
    raise exception 'only admins can hide, show or approve places';
  end if;
  return new;
end $$;
create trigger places_guard_moderator before update on public.places
  for each row execute function public.guard_moderator_update();

-- Who resolved a report is kept in history.
create trigger audit after insert or update or delete on public.reports
  for each row execute function public.write_audit();

-- ---- Photos --------------------------------------------------------------
-- Public read; staff write under <place id>/ (moderators only for their places). 2 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('place-photos', 'place-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy photos_read on storage.objects for select using (bucket_id = 'place-photos');
create policy photos_write on storage.objects for insert to authenticated
  with check (bucket_id = 'place-photos' and (public.is_admin() or public.moderates((storage.foldername(name))[1])));
create policy photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'place-photos' and (public.is_admin() or public.moderates((storage.foldername(name))[1])));

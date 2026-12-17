-- cp4: access rules (RLS is the only real guard, ADR-001), history triggers, report intake.

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.id = (select auth.uid()) and s.role = 'admin')
$$;

create function public.moderates(pid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.place_moderators m
    where m.staff_id = (select auth.uid()) and m.place_id = pid
  )
$$;

create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.id = (select auth.uid()))
$$;

alter table public.categories enable row level security;
alter table public.halal_levels enable row level security;
alter table public.regions enable row level security;
alter table public.places enable row level security;
alter table public.staff enable row level security;
alter table public.place_moderators enable row level security;
alter table public.reports enable row level security;
alter table public.audit_log enable row level security;

-- Lists: everyone reads, admins write.
create policy lists_read on public.categories for select using (true);
create policy lists_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy lists_read on public.halal_levels for select using (true);
create policy lists_admin on public.halal_levels for all using (public.is_admin()) with check (public.is_admin());
create policy lists_read on public.regions for select using (true);
create policy lists_admin on public.regions for all using (public.is_admin()) with check (public.is_admin());

-- Places: visitors see published; staff also see their hidden places; moderators only update their own.
create policy places_read on public.places for select
  using (published or public.is_admin() or public.moderates(id));
create policy places_admin on public.places for all using (public.is_admin()) with check (public.is_admin());
create policy places_moderator_update on public.places for update
  using (public.moderates(id)) with check (public.moderates(id));

-- Staff and links: admins manage; staff read their own rows. No self-service writes.
create policy staff_read on public.staff for select using (id = (select auth.uid()) or public.is_admin());
create policy staff_admin on public.staff for all using (public.is_admin()) with check (public.is_admin());
create policy links_read on public.place_moderators for select using (staff_id = (select auth.uid()) or public.is_admin());
create policy links_admin on public.place_moderators for all using (public.is_admin()) with check (public.is_admin());

-- Reports: no direct visitor access at all; they go through submit_report().
create policy reports_read on public.reports for select using (public.is_admin() or public.moderates(place_id));
create policy reports_update on public.reports for update
  using (public.is_admin() or public.moderates(place_id))
  with check (public.is_admin() or public.moderates(place_id));

-- History: staff read (moderators only their places); nobody writes through the API.
create policy audit_read on public.audit_log for select
  using (public.is_admin() or (table_name = 'places' and public.moderates(row_id)));

revoke all on public.staff, public.place_moderators, public.reports, public.audit_log from anon;
revoke insert, update, delete, truncate on public.audit_log from authenticated, service_role;

-- History is written by the database, so no client can skip it.
create function public.write_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rid text := coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id');
begin
  insert into public.audit_log (actor, table_name, row_id, action, old, new)
  values (
    (select auth.uid()), tg_table_name, rid, tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return null;
end $$;

create trigger audit after insert or update or delete on public.places for each row execute function public.write_audit();
create trigger audit after insert or update or delete on public.categories for each row execute function public.write_audit();
create trigger audit after insert or update or delete on public.halal_levels for each row execute function public.write_audit();
create trigger audit after insert or update or delete on public.regions for each row execute function public.write_audit();

-- Visitor report intake. Soft spam limit: 3 per device token per place per day (see design.md).
create function public.submit_report(p_place_id text, p_note text, p_device text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_device is null or p_device = '' or char_length(p_device) > 64 then
    raise exception 'invalid_device';
  end if;
  if char_length(coalesce(p_note, '')) > 500 then
    raise exception 'note_too_long';
  end if;
  if not exists (select 1 from public.places where id = p_place_id and published) then
    raise exception 'place_not_found';
  end if;
  if (select count(*) from public.reports
      where place_id = p_place_id and device_token = p_device
        and created_at > now() - interval '1 day') >= 3 then
    raise exception 'rate_limited';
  end if;
  insert into public.reports (place_id, note, device_token)
  values (p_place_id, nullif(trim(p_note), ''), p_device);
end $$;
revoke execute on function public.submit_report(text, text, text) from public;
grant execute on function public.submit_report(text, text, text) to anon, authenticated;

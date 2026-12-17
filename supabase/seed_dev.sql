-- Local development only. First admin: sign in at /admin with this email (magic link arrives in the local inbox,
-- http://127.0.0.1:54324). In production, insert the real first admin's email by hand (docs/admin-setup.md).
insert into public.staff_invites (email, role, display_name)
values ('admin@example.test', 'admin', 'Local admin')
on conflict do nothing;

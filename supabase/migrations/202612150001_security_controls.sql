-- Security controls for application data. Apply only after reviewing the role bootstrap plan.
-- This migration does not change Supabase Auth, Turnstile, SMTP, OTP, or MFA tables.

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'teacher', 'student')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

alter table public.user_roles enable row level security;
alter table public.user_roles add column if not exists assigned_by uuid references auth.users(id) on delete set null;
alter table public.user_roles add column if not exists created_at timestamptz not null default now();

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = required_role
  );
$$;

revoke all on function public.has_role(text) from public, anon;
grant execute on function public.has_role(text) to authenticated;

drop policy if exists "users can read their own roles after MFA" on public.user_roles;
drop policy if exists "Users can read their own role" on public.user_roles;
create policy "users can read their own roles after MFA"
  on public.user_roles for select to authenticated
  using (user_id = auth.uid() and public.has_email_mfa_access());

drop policy if exists "admins can manage roles after MFA" on public.user_roles;
create policy "admins can manage roles after MFA"
  on public.user_roles for all to authenticated
  using (public.has_role('admin') and public.has_email_mfa_access())
  with check (public.has_role('admin') and public.has_email_mfa_access());

revoke all on public.user_roles from anon;
grant select on public.user_roles to authenticated;

-- The applications migration may already have created these policies. Recreate them
-- with the same role check plus the existing email-MFA authorization gate.
drop policy if exists "Admins can read applications" on public.applications;
create policy "Admins can read applications"
  on public.applications for select to authenticated
  using (public.has_role('admin') and public.has_email_mfa_access());

drop policy if exists "Admins can update application status" on public.applications;
create policy "Admins can update application status"
  on public.applications for update to authenticated
  using (public.has_role('admin') and public.has_email_mfa_access())
  with check (public.has_role('admin') and public.has_email_mfa_access());

create table if not exists public.security_audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type ~ '^[a-z][a-z0-9_.-]{2,63}$'),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (octet_length(metadata::text) <= 4096)
);

create index if not exists security_audit_log_actor_created_idx
  on public.security_audit_log (actor_user_id, created_at desc);
create index if not exists security_audit_log_type_created_idx
  on public.security_audit_log (event_type, created_at desc);
alter table public.security_audit_log enable row level security;
revoke all on public.security_audit_log from anon, authenticated;

create or replace function public.write_security_audit_event(
  p_actor_user_id uuid,
  p_event_type text,
  p_metadata jsonb default '{}'::jsonb
) returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  audit_id bigint;
begin
  if p_event_type !~ '^[a-z][a-z0-9_.-]{2,63}$' then
    raise exception 'invalid_event_type';
  end if;
  if octet_length(coalesce(p_metadata, '{}'::jsonb)::text) > 4096 then
    raise exception 'metadata_too_large';
  end if;
  insert into public.security_audit_log (actor_user_id, event_type, metadata)
  values (p_actor_user_id, p_event_type, coalesce(p_metadata, '{}'::jsonb))
  returning id into audit_id;
  return audit_id;
end;
$$;

revoke all on function public.write_security_audit_event(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.write_security_audit_event(uuid, text, jsonb) to service_role;

create table if not exists public.security_notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_type text not null check (notification_type ~ '^[a-z][a-z0-9_.-]{2,63}$'),
  title text not null check (char_length(title) between 1 and 160),
  body text not null check (char_length(body) between 1 and 2000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists security_notifications_user_created_idx
  on public.security_notifications (user_id, created_at desc);
alter table public.security_notifications enable row level security;

drop policy if exists "users can read their own security notifications after MFA" on public.security_notifications;
create policy "users can read their own security notifications after MFA"
  on public.security_notifications for select to authenticated
  using (user_id = auth.uid() and public.has_email_mfa_access());

drop policy if exists "users can mark their own security notifications read" on public.security_notifications;
create policy "users can mark their own security notifications read"
  on public.security_notifications for update to authenticated
  using (user_id = auth.uid() and public.has_email_mfa_access())
  with check (user_id = auth.uid() and public.has_email_mfa_access());

revoke all on public.security_notifications from anon;
grant select on public.security_notifications to authenticated;
grant update (read_at) on public.security_notifications to authenticated;

create or replace function public.create_security_notification(
  p_user_id uuid,
  p_notification_type text,
  p_title text,
  p_body text
) returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  notification_id bigint;
begin
  insert into public.security_notifications (user_id, notification_type, title, body)
  values (p_user_id, p_notification_type, p_title, p_body)
  returning id into notification_id;
  return notification_id;
end;
$$;

revoke all on function public.create_security_notification(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.create_security_notification(uuid, text, text, text) to service_role;

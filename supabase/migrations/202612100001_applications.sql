create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 160),
  phone text not null check (char_length(btrim(phone)) between 7 and 32),
  purpose text not null check (purpose in ('admissions_consultation', 'open_day', 'trial_lesson')),
  preferred_contact text check (preferred_contact is null or preferred_contact in ('whatsapp', 'telegram')),
  consent_given boolean not null default false check (consent_given),
  status text not null default 'new' check (status in ('new', 'contacted', 'enrolled')),
  created_at timestamptz not null default now()
);
create index if not exists applications_created_at_idx on public.applications (created_at desc);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'teacher', 'admin'))
);

create table if not exists public.application_rate_limits (
  bucket_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1
);

create or replace function public.allow_application_submission(p_bucket_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  insert into public.application_rate_limits (bucket_hash, window_started_at, request_count)
  values (p_bucket_hash, now(), 1)
  on conflict (bucket_hash) do update
    set window_started_at = case
          when public.application_rate_limits.window_started_at < now() - interval '10 minutes' then now()
          else public.application_rate_limits.window_started_at
        end,
        request_count = case
          when public.application_rate_limits.window_started_at < now() - interval '10 minutes' then 1
          else public.application_rate_limits.request_count + 1
        end
  returning request_count into current_count;

  return current_count <= 5;
end;
$$;

alter table public.applications enable row level security;
alter table public.user_roles enable row level security;
alter table public.application_rate_limits enable row level security;

revoke all on public.applications from anon, authenticated;
grant select on public.applications to authenticated;
grant update (status) on public.applications to authenticated;
grant select, insert on public.applications to service_role;
revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
revoke all on public.application_rate_limits from anon, authenticated;
revoke all on function public.allow_application_submission(text) from public, anon, authenticated;
grant execute on function public.allow_application_submission(text) to service_role;

drop policy if exists "Admins can read applications" on public.applications;
create policy "Admins can read applications" on public.applications
  for select to authenticated
  using (exists (
    select 1 from public.user_roles
    where user_roles.user_id = (select auth.uid()) and user_roles.role = 'admin'
  ));

drop policy if exists "Admins can update application status" on public.applications;
create policy "Admins can update application status" on public.applications
  for update to authenticated
  using (exists (
    select 1 from public.user_roles
    where user_roles.user_id = (select auth.uid()) and user_roles.role = 'admin'
  ))
  with check (exists (
    select 1 from public.user_roles
    where user_roles.user_id = (select auth.uid()) and user_roles.role = 'admin'
  ));

drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()));

comment on table public.applications is 'Public applicant submissions. Inserts are handled only by the submit-application Edge Function; client reads are admin-only.';

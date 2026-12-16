-- Private user profile storage. Apply after the existing Auth/MFA migrations.
-- Client users may read their own profile, while progress and scores are server-owned.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (full_name is null or char_length(btrim(full_name)) between 1 and 120),
  created_at timestamptz not null default now(),
  learning_progress jsonb not null default '{}'::jsonb,
  game_progress jsonb not null default '{}'::jsonb,
  total_score integer not null default 0 check (total_score >= 0)
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "users can read their own profile" on public.profiles;
create policy "users can read their own profile"
  on public.profiles for select to authenticated
  using (id = auth.uid() and public.has_email_mfa_access());

create or replace function public.handle_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_profile();

insert into public.profiles (id, full_name)
select id, nullif(btrim(raw_user_meta_data ->> 'full_name'), '')
from auth.users
on conflict (id) do nothing;

revoke all on function public.handle_new_profile() from public, anon, authenticated;
grant execute on function public.handle_new_profile() to service_role;

create table if not exists public.email_mfa_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts >= 0),
  max_attempts smallint not null default 5 check (max_attempts between 1 and 10),
  sent_at timestamptz not null default now(),
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists email_mfa_challenges_rate_limit_idx
  on public.email_mfa_challenges (user_id, created_at desc);

alter table public.email_mfa_challenges enable row level security;

create table if not exists public.email_mfa_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  verified_until timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, session_id)
);

alter table public.email_mfa_access enable row level security;

create policy "users can read their current email mfa access"
  on public.email_mfa_access for select to authenticated
  using (
    user_id = auth.uid()
    and session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid
  );

create or replace function public.issue_email_mfa_challenge(
  p_user_id uuid,
  p_session_id uuid,
  p_otp_hash text,
  p_expires_at timestamptz
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  challenge_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_session_id::text, 0));

  if exists (
    select 1 from public.email_mfa_challenges
    where user_id = p_user_id and session_id = p_session_id
      and consumed_at is null and sent_at > now() - interval '30 seconds'
  ) then
    raise exception 'otp_cooldown';
  end if;

  if (
    select count(*) from public.email_mfa_challenges
    where user_id = p_user_id and session_id = p_session_id
      and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'otp_rate_limited';
  end if;

  update public.email_mfa_challenges
  set consumed_at = coalesce(consumed_at, now())
  where user_id = p_user_id and session_id = p_session_id and consumed_at is null;

  insert into public.email_mfa_challenges (user_id, session_id, otp_hash, expires_at)
  values (p_user_id, p_session_id, p_otp_hash, p_expires_at)
  returning id into challenge_id;

  return challenge_id;
end;
$$;

create or replace function public.consume_email_mfa_challenge(
  p_user_id uuid,
  p_session_id uuid,
  p_challenge_id uuid,
  p_otp_hash text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  challenge public.email_mfa_challenges;
begin
  select * into challenge
  from public.email_mfa_challenges
  where id = p_challenge_id and user_id = p_user_id and session_id = p_session_id
  for update;

  if not found or challenge.consumed_at is not null then return 'reused'; end if;
  if challenge.expires_at <= now() then return 'expired'; end if;
  if challenge.attempts >= challenge.max_attempts then return 'locked'; end if;

  if challenge.otp_hash <> p_otp_hash then
    update public.email_mfa_challenges set attempts = attempts + 1 where id = challenge.id;
    return 'invalid';
  end if;

  update public.email_mfa_challenges set consumed_at = now() where id = challenge.id;
  insert into public.email_mfa_access (user_id, session_id, verified_until)
  values (p_user_id, p_session_id, now() + interval '12 hours')
  on conflict (user_id, session_id) do update
    set verified_until = excluded.verified_until, updated_at = now();
  return 'verified';
end;
$$;

create or replace function public.cancel_email_mfa_challenge(p_challenge_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.email_mfa_challenges set consumed_at = coalesce(consumed_at, now()) where id = p_challenge_id;
$$;

revoke all on public.email_mfa_challenges from anon, authenticated;
revoke all on public.email_mfa_access from anon;
revoke all on function public.issue_email_mfa_challenge(uuid, uuid, text, timestamptz) from public, anon, authenticated;
revoke all on function public.consume_email_mfa_challenge(uuid, uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.cancel_email_mfa_challenge(uuid) from public, anon, authenticated;
grant select on public.email_mfa_access to authenticated;
grant execute on function public.issue_email_mfa_challenge(uuid, uuid, text, timestamptz) to service_role;
grant execute on function public.consume_email_mfa_challenge(uuid, uuid, uuid, text) to service_role;
grant execute on function public.cancel_email_mfa_challenge(uuid) to service_role;

create or replace function public.has_email_mfa_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.email_mfa_access
    where user_id = auth.uid()
      and session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid
      and verified_until > now()
  );
$$;

revoke all on function public.has_email_mfa_access() from public, anon;
grant execute on function public.has_email_mfa_access() to authenticated;

-- Add `public.has_email_mfa_access()` to every protected-data RLS policy.
-- Example: `using (user_id = auth.uid() and public.has_email_mfa_access())`.

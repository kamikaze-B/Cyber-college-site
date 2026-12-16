-- Add an account-wide OTP issuance limit in addition to the per-session limit.
-- This migration replaces the service-role-only issue function in place.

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
  current_session_count integer;
  current_account_count integer;
begin
  -- Serialize all issuance attempts for the account, including parallel sessions.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select count(*) into current_account_count
  from public.email_mfa_challenges
  where user_id = p_user_id
    and created_at > now() - interval '1 hour';

  if current_account_count >= 10 then
    raise exception 'otp_account_rate_limited';
  end if;

  select count(*) into current_session_count
  from public.email_mfa_challenges
  where user_id = p_user_id
    and session_id = p_session_id
    and created_at > now() - interval '1 hour';

  if current_session_count >= 5 then
    raise exception 'otp_rate_limited';
  end if;

  if exists (
    select 1 from public.email_mfa_challenges
    where user_id = p_user_id
      and session_id = p_session_id
      and consumed_at is null
      and sent_at > now() - interval '30 seconds'
  ) then
    raise exception 'otp_cooldown';
  end if;

  update public.email_mfa_challenges
  set consumed_at = coalesce(consumed_at, now())
  where user_id = p_user_id
    and session_id = p_session_id
    and consumed_at is null;

  insert into public.email_mfa_challenges (user_id, session_id, otp_hash, expires_at)
  values (p_user_id, p_session_id, p_otp_hash, p_expires_at)
  returning id into challenge_id;

  return challenge_id;
end;
$$;

revoke all on function public.issue_email_mfa_challenge(uuid, uuid, text, timestamptz) from public, anon, authenticated;
grant execute on function public.issue_email_mfa_challenge(uuid, uuid, text, timestamptz) to service_role;

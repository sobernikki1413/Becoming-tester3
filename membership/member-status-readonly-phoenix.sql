-- Phoenix Test ONLY. Read-only, member-owned membership status RPC.
-- No membership rows, entitlements, payments, or auth accounts are changed.
-- Works under the table's existing own-user SELECT RLS policy.
begin;
create or replace function public.becoming_my_membership_status()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $fn$
  select jsonb_build_object(
    'trial_started_at', m.trial_started_at,
    'trial_ends_at', m.trial_ends_at,
    'trial_used', (m.trial_started_at is not null or m.trial_ends_at is not null),
    'premium_until', m.premium_until,
    'premium_source', m.premium_source
  )
  from public.becoming_memberships as m
  where m.user_id = (select auth.uid())
  limit 1
$fn$;
revoke all on function public.becoming_my_membership_status() from public, anon, authenticated;
grant execute on function public.becoming_my_membership_status() to authenticated;
commit;

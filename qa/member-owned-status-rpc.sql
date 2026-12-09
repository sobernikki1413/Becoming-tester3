-- Phoenix Test only: safe, read-only member-owned membership status.
-- Does not modify memberships, accounts, transactions or billing settings.
-- Inherits the caller's RLS permissions (SECURITY INVOKER).
begin;
create function public.becoming_my_membership_status()
returns jsonb
language sql stable security invoker set search_path = ''
as $status$
  select jsonb_build_object(
    'trial_started_at', m.trial_started_at,
    'trial_ends_at', m.trial_ends_at,
    'premium_until', m.premium_until,
    'premium_source', m.premium_source,
    'trial_used', (m.trial_started_at is not null or m.trial_ends_at is not null)
  )
  from public.becoming_memberships as m
  where m.user_id = (select auth.uid())
  limit 1
$status$;
revoke all on function public.becoming_my_membership_status() from public, anon, authenticated;
grant execute on function public.becoming_my_membership_status() to authenticated;
commit;

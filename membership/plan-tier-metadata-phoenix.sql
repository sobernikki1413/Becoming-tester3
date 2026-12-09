-- Phoenix Test only. Adds verified-plan metadata to existing membership records.
-- Does NOT charge, grant Premium, change memberships or enroll any current account.
begin;
alter table public.becoming_memberships
  add column if not exists plan_tier text,
  add column if not exists plan_period text;
alter table public.becoming_memberships
  add constraint becoming_plan_tier_valid
  check (plan_tier is null or plan_tier in ('accessibility','standard','supporter'));
alter table public.becoming_memberships
  add constraint becoming_plan_period_valid
  check (plan_period is null or plan_period in ('monthly','annual'));
alter table public.becoming_memberships
  add constraint becoming_plan_pair_valid
  check ((plan_tier is null) = (plan_period is null));

create or replace function public.becoming_my_membership_status()
returns jsonb language sql stable security invoker set search_path=''
as $fn$
select jsonb_build_object(
 'trial_started_at',m.trial_started_at,
 'trial_ends_at',m.trial_ends_at,
 'trial_used',(m.trial_started_at is not null or m.trial_ends_at is not null),
 'premium_until',m.premium_until,
 'premium_source',m.premium_source,
 'plan_tier',m.plan_tier,
 'plan_period',m.plan_period
)
from public.becoming_memberships m
where m.user_id=(select auth.uid())
limit 1
$fn$;
revoke all on function public.becoming_my_membership_status() from public,anon,authenticated;
grant execute on function public.becoming_my_membership_status() to authenticated;
commit;

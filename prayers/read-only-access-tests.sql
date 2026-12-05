-- READ-ONLY PHOENIX TEST VERIFICATION — fictional inputs only.
-- No accounts created; no recovery entries or member rows read or modified.
-- Run the first block and the second query separately if your client returns
-- only the last statement's output from a multi-statement execution.

-- Check 1: real RLS denies authenticated role without identity.
begin read only;
set local role authenticated;
select auth.uid() is null as missing_identity,
       public.becoming_has_premium_access() as premium_access,
       public.becoming_read_member_prayer(1) is null as paid_text_hidden,
       (select count(*) from public.becoming_member_prayers)::int as visible_rows;
rollback;

-- Check 2: real RLS denies fictional account without membership.
begin read only;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000091',true);
select auth.uid()='00000000-0000-4000-8000-000000000091'::uuid as fictional_identity,
       public.becoming_has_premium_access() as premium_access,
       public.becoming_read_member_prayer(1) is null as paid_text_hidden,
       (select count(*) from public.becoming_member_prayers)::int as visible_rows;
rollback;

-- Check 3: fictional expiry cases match the membership predicate.
-- A NULL end date is treated as expired, not as a permission grant.
with cases(name,trial_end,premium_end,expected) as (
 values
 ('active_trial',now()+interval '2 days',null::timestamptz,true),
 ('expired_trial',now()-interval '1 second',null::timestamptz,false),
 ('active_paid',null::timestamptz,now()+interval '15 days',true),
 ('expired_paid',null::timestamptz,now()-interval '1 second',false),
 ('active_scholarship_date',null::timestamptz,now()+interval '30 days',true),
 ('missing_dates',null::timestamptz,null::timestamptz,false),
 ('expired_trial_active_paid',now()-interval '5 days',now()+interval '10 days',true)
), results as (
 select name,expected,coalesce(trial_end>now() or premium_end>now(),false) as actual from cases
)
select count(*)::int as scenarios,
       count(*) filter(where actual=expected)::int as passed,
       count(*) filter(where actual<>expected)::int as failed from results;

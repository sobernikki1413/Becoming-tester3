-- Phoenix Test only: trusted, read-only plan-price lookup.
-- Does not create a checkout, charge a card, save a tier, or grant access.
begin;
create or replace function public.becoming_membership_price_quote(p_tier text,p_period text)
returns jsonb language sql stable security invoker set search_path=''
as $fn$
select jsonb_build_object('tier',v.tier,'period',v.period,'amount_cents',v.amount_cents,'currency','USD','test_only',true)
from (values
 ('accessibility'::text,'monthly'::text,299),
 ('accessibility','annual',1999),
 ('standard','monthly',399),
 ('standard','annual',2999),
 ('supporter','monthly',699),
 ('supporter','annual',4999)
) as v(tier,period,amount_cents)
where v.tier=p_tier and v.period=p_period
limit 1;
$fn$;
revoke all on function public.becoming_membership_price_quote(text,text) from public,anon,authenticated;
grant execute on function public.becoming_membership_price_quote(text,text) to authenticated;
commit;

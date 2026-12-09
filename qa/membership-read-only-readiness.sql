-- READ-ONLY membership and authentication readiness check for Phoenix Test.
-- Safe to rerun: examines function metadata and grants, not membership or account rows.
-- Required by index.html membership and prayer UI. This does NOT activate trials or billing.
with required(name,signature,required_for_launch) as (
 values
 ('becoming_has_premium_access','public.becoming_has_premium_access()',true),
 ('becoming_read_member_prayer','public.becoming_read_member_prayer(integer)',true),
 ('becoming_start_trial','public.becoming_start_trial()',true),
 ('becoming_my_membership_status','public.becoming_my_membership_status()',true),
 ('becoming_cancel_manual_membership','public.becoming_cancel_manual_membership()',true)
)
select name,
       to_regprocedure(signature) is not null as installed,
       case when to_regprocedure(signature) is not null
         then has_function_privilege('authenticated',to_regprocedure(signature),'EXECUTE')
         else false end as authenticated_can_execute,
       case when to_regprocedure(signature) is not null
         then has_function_privilege('anon',to_regprocedure(signature),'EXECUTE')
         else false end as anonymous_can_execute
from required order by name;

-- Keep existing member data intact. Do not enable currently disabled UI
-- until these RPCs have been reviewed for RLS/auth and tested end-to-end
-- with synthetic accounts. An installed RPC alone does not prove safety.

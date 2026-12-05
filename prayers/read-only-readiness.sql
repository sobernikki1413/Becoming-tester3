-- Read-only installation readiness for Becoming Phoenix Test or isolated QA database.
-- Safe to execute without reading personal recovery records or changing any data.
select
 to_regprocedure('public.becoming_has_premium_access()') is not null as eligibility_rpc_installed,
 to_regprocedure('public.becoming_read_member_prayer(integer)') is not null as member_prayer_rpc_installed,
 to_regclass('public.becoming_member_prayers') is not null as member_prayer_table_installed,
 exists(
   select 1 from pg_policies
    where schemaname='public'
      and tablename='becoming_memberships'
      and cmd='SELECT'
      and roles @> array['authenticated'::name]
      and qual like '%auth.uid()%'
 ) as membership_has_owner_select_policy,
 has_table_privilege('authenticated','public.becoming_memberships','SELECT') as membership_read_granted,
 exists(
   select 1 from information_schema.columns
   where table_schema='public' and table_name='becoming_memberships'
   and column_name='trial_ends_at'
 ) as trial_column_ready,
 exists(
   select 1 from information_schema.columns
   where table_schema='public' and table_name='becoming_memberships'
   and column_name='premium_until'
 ) as premium_column_ready;

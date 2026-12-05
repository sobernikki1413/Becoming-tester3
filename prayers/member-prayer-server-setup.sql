-- TEST-BRANCH PLAN ONLY. DO NOT RUN against production or current shared Supabase.
-- No prayer bodies are committed. Load the 49 replacement texts from the private manuscript
-- through an authorized, separately reviewed admin-only database session.
-- This script creates a membership eligibility function based on unexpired trial_ends_at
-- or premium_until, matching the observed Phoenix Test schema. Scholarship eligibility
-- must be represented by a valid premium_until; verify this before any deployment.
begin;
-- Verified in Phoenix Test schema on December 5, 2026: authenticated users
-- already have SELECT plus an own-user RLS policy on becoming_memberships.
-- This helper is SECURITY INVOKER, so that RLS remains enforceable.
create or replace function public.becoming_has_premium_access()
returns boolean
language sql stable security invoker set search_path = ''
as $fn$
 select exists(
  select 1 from public.becoming_memberships m
  where m.user_id = (select auth.uid())
    and (
      m.trial_ends_at > now()
      or m.premium_until > now()
    )
 )
$fn$;
revoke all on function public.becoming_has_premium_access() from public, anon, authenticated;
grant execute on function public.becoming_has_premium_access() to authenticated;
create table if not exists public.becoming_member_prayers (
 prayer_id smallint primary key check (prayer_id between 1 and 54 and prayer_id not in (3,5,7,11,40)),
 body text not null check (char_length(btrim(body)) > 0),
 updated_at timestamptz not null default now()
);
alter table public.becoming_member_prayers enable row level security;
revoke all on table public.becoming_member_prayers from public, anon, authenticated;
grant select on table public.becoming_member_prayers to authenticated;
drop policy if exists becoming_read_premium_prayers on public.becoming_member_prayers;
create policy becoming_read_premium_prayers
 on public.becoming_member_prayers
 for select to authenticated
 using ((select auth.uid()) is not null and (select public.becoming_has_premium_access()));
create or replace function public.becoming_read_member_prayer(prayer_number integer)
returns text language sql stable security invoker set search_path = ''
as $fn$
 select p.body from public.becoming_member_prayers p
 where p.prayer_id = prayer_number
   and prayer_number between 1 and 54
   and prayer_number not in (3,5,7,11,40)
 limit 1
$fn$;
revoke all on function public.becoming_read_member_prayer(integer) from public, anon, authenticated;
grant execute on function public.becoming_read_member_prayer(integer) to authenticated;
commit;

-- Acceptance tests to execute only in an isolated, authorized Supabase test environment:
-- 0. Read-only schema verification: membership own-user SELECT policy is active and trial_ends_at/premium_until exist.
-- 1. Anonymous RPC call must fail. No auth role must never see member prayer bodies.
-- 2. Signed-in non-member must see zero rows and receive no body.
-- 3. Verified paid, trial, and scholarship members may read a seeded fictional prayer.
-- 4. Expired access must lose the ability to read on the next request.
-- 4a. On missing membership or NULL end dates, fail closed.
-- 4b. Do not trust premium_source alone as entitlement; only the unexpired timestamps count.
-- 5. Member requests for #3/#5/#7/#11/#40 must return no member body.
-- 6. No client roles have INSERT, UPDATE or DELETE privileges.
-- 7. After authorizing initial content import, ensure all 49 distinct paid prayer IDs
--    exist; do not upload a manuscript file into a public storage bucket or Git history.

-- Applied in Phoenix Test project aqoaugennciniiwyduxd, 2026-12-17.
-- Reproducible consolidated migration: create isolated verified paid snapshots.
-- Existing member_profiles, personal records, scholarship and trial data stay intact.
-- A trusted server must independently verify RevenueCat/annual provider events BEFORE
-- calling this service-role-only routine. This never grants membership by itself.
create table becoming_billing_internal.verified_paid_snapshots (
 user_id uuid primary key references auth.users(id) on delete cascade,
 monthly_until timestamptz,
 annual_until timestamptz,
 verified_at timestamptz not null,
 updated_at timestamptz not null default now(),
 constraint becoming_monthly_expiry_after_verification check
   (monthly_until is null or monthly_until > verified_at),
 constraint becoming_annual_expiry_after_verification check
   (annual_until is null or annual_until > verified_at)
);
alter table becoming_billing_internal.verified_paid_snapshots enable row level security;
revoke all on becoming_billing_internal.verified_paid_snapshots from public,anon,authenticated;
grant select,insert,update on becoming_billing_internal.verified_paid_snapshots to service_role;

create function becoming_billing_internal.record_verified_paid_snapshot(
 p_user_id uuid, p_monthly_until timestamptz, p_annual_until timestamptz,
 p_verified_at timestamptz
) returns boolean
language plpgsql security invoker set search_path=''
as $body$
declare v_rows bigint;
begin
 if p_user_id is null or p_verified_at is null
    or p_verified_at > now()+interval '30 seconds'
    or p_verified_at < now()-interval '5 minutes' then
   raise exception 'Fresh verified account and provider state required' using errcode='22023';
 end if;
 if (p_monthly_until is not null and p_monthly_until <= p_verified_at)
    or (p_annual_until is not null and p_annual_until <= p_verified_at) then
   raise exception 'Current paid expiration or NULL required' using errcode='22023';
 end if;
 insert into becoming_billing_internal.verified_paid_snapshots
  (user_id,monthly_until,annual_until,verified_at,updated_at)
 values (p_user_id,p_monthly_until,p_annual_until,p_verified_at,now())
 on conflict(user_id) do update
 set monthly_until=excluded.monthly_until,
     annual_until=excluded.annual_until,
     verified_at=excluded.verified_at,
     updated_at=now()
 where becoming_billing_internal.verified_paid_snapshots.verified_at < excluded.verified_at;
 get diagnostics v_rows = row_count;
 return v_rows=1;
end;
$body$;
revoke all on function becoming_billing_internal.record_verified_paid_snapshot(uuid,timestamptz,timestamptz,timestamptz)
 from public,anon,authenticated;
grant execute on function becoming_billing_internal.record_verified_paid_snapshot(uuid,timestamptz,timestamptz,timestamptz)
 to service_role;
comment on table becoming_billing_internal.verified_paid_snapshots is
 'Phoenix Test only: server-verified current paid expirations; no browser access, no automatic entitlement grants. Trial and scholarship records are independent.';

-- Applied ONLY to isolated Phoenix Test aqoaugennciniiwyduxd on 2026-12-17.
-- Privileged service-role RPC: reads already-verified private snapshot.
-- It does NOT accept a client-provided expiration date, purchase, or receipt.
-- Preserve admin/scholarship grants and all trial information, and replace
-- subscription expiration with the verified store dates (including revocation).
create or replace function becoming_billing_internal.apply_verified_paid_snapshot(p_user_id uuid)
returns jsonb language plpgsql security invoker set search_path=''
as $body$
declare
 v_snapshot becoming_billing_internal.verified_paid_snapshots%rowtype;
 v_old_source text;
 v_monthly_active boolean;
 v_annual_active boolean;
 v_until timestamptz;
 v_period text;
begin
 if p_user_id is null then
  raise exception 'Member ID required' using errcode='22023';
 end if;
 select * into v_snapshot
 from becoming_billing_internal.verified_paid_snapshots
 where user_id=p_user_id for update;
 if not found or v_snapshot.verified_at < now()-interval '5 minutes'
    or v_snapshot.verified_at > now()+interval '30 seconds' then
  raise exception 'Fresh verified paid state required' using errcode='22023';
 end if;
 v_monthly_active:=v_snapshot.monthly_until>now();
 v_annual_active:=v_snapshot.annual_until>now();
 v_until:=greatest(
   case when v_monthly_active then v_snapshot.monthly_until else null end,
   case when v_annual_active then v_snapshot.annual_until else null end
 );
 v_period:=case
  when v_until is null then null
  when v_annual_active and v_snapshot.annual_until=v_until then 'annual'
  else 'monthly' end;
 insert into public.becoming_memberships(user_id)
 values(p_user_id) on conflict(user_id) do nothing;
 select premium_source into v_old_source from public.becoming_memberships
 where user_id=p_user_id for update;
 if v_old_source is not null and v_old_source<>'subscription' then
  return jsonb_build_object('applied',false,'reason','preserved_nonpayment_grant');
 end if;
 update public.becoming_memberships
 set premium_until=v_until,
     premium_source=case when v_until is null then null else 'subscription' end,
     plan_tier=case when v_until is null then null else 'standard' end,
     plan_period=v_period,
     updated_at=now()
 where user_id=p_user_id;
 return jsonb_build_object('applied',true,'paid_until',v_until,'period',v_period);
end;
$body$;
revoke all on function becoming_billing_internal.apply_verified_paid_snapshot(uuid)
 from public,anon,authenticated;
grant execute on function becoming_billing_internal.apply_verified_paid_snapshot(uuid) to service_role;
comment on function becoming_billing_internal.apply_verified_paid_snapshot(uuid) is
 'Phoenix Test only. Apply current fresh private provider-verified snapshot to subscription grant, preserve administrative/scholarship grants and trials. Call only in trusted service role after independent provider verification.';

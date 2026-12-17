-- Applied ONLY in Phoenix Test aqoaugennciniiwyduxd on 2026-12-17.
-- Trusted backend must verify both monthly provider status and annual purchases;
-- do not pass untrusted client values. A single Postgres function call makes
-- snapshot persistence and actual paid membership changes atomic.
create or replace function becoming_billing_internal.record_and_apply_verified_paid_snapshot(
 p_user_id uuid,p_monthly_until timestamptz,p_annual_until timestamptz,p_verified_at timestamptz
) returns jsonb
language plpgsql security invoker set search_path=''
as $body$
declare v_stored boolean; v_result jsonb;
begin
 v_stored:=becoming_billing_internal.record_verified_paid_snapshot(
  p_user_id,p_monthly_until,p_annual_until,p_verified_at
 );
 if not v_stored then
  return jsonb_build_object('snapshot_stored',false,'membership_applied',false,'reason','stale_or_duplicate');
 end if;
 v_result:=becoming_billing_internal.apply_verified_paid_snapshot(p_user_id);
 return jsonb_build_object(
  'snapshot_stored',true,
  'membership_applied',coalesce((v_result->>'applied')::boolean,false),
  'reason',v_result->>'reason'
 );
end;
$body$;
revoke all on function becoming_billing_internal.record_and_apply_verified_paid_snapshot(uuid,timestamptz,timestamptz,timestamptz)
 from public,anon,authenticated;
grant execute on function becoming_billing_internal.record_and_apply_verified_paid_snapshot(uuid,timestamptz,timestamptz,timestamptz)
 to service_role;
comment on function becoming_billing_internal.record_and_apply_verified_paid_snapshot(uuid,timestamptz,timestamptz,timestamptz)
 is 'Phoenix Test: atomic service-role-only verified paid snapshot + membership reconciliation; trusted server must reverify provider before invocation.';

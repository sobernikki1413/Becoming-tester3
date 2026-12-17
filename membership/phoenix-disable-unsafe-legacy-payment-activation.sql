-- Applied ONLY to Phoenix Test project aqoaugennciniiwyduxd on 2026-12-17.
-- The previous activate_verified_event(p_event_id) blindly added a full month or year
-- to premium_until, without using the actual verified subscription expiry, and had
-- no refund/reversal handling. This MUST NOT run for paid access.
-- The verified_events table held ZERO rows at the time of this change.
create or replace function becoming_billing_internal.activate_verified_event(p_event_id bigint)
returns jsonb language plpgsql security invoker set search_path=''
as $body$
begin
 raise exception 'Legacy fixed-term payment activation is disabled. Provider-verified entitlement reconciliation required.'
  using errcode='0A000';
end;
$body$;
revoke all on function becoming_billing_internal.activate_verified_event(bigint) from public,anon,authenticated,service_role;
comment on function becoming_billing_internal.activate_verified_event(bigint)
 is 'DISABLED on Phoenix Test: legacy additive monthly/annual grants could over-extend subscriptions and cannot process refunds. Use verified provider-state reconciliation before re-enabling billing.';

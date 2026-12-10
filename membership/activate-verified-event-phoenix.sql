-- Phoenix Test only. A trusted provider webhook must verify an actual payment
-- before inserting into the private verified_events ledger. This routine DOES NOT
-- verify provider signatures and must never be exposed to browsers.
-- No real users are changed by installing this migration.
begin;
alter table becoming_billing_internal.verified_events
  add column if not exists granted_until timestamptz;
alter table becoming_billing_internal.verified_events
  add constraint becoming_fulfilled_date_pair
  check ((fulfilled_at is null) = (granted_until is null));

grant usage on schema becoming_billing_internal to service_role;
grant select,insert,update on becoming_billing_internal.verified_events to service_role;
grant usage,select on all sequences in schema becoming_billing_internal to service_role;

create or replace function becoming_billing_internal.activate_verified_event(p_event_id bigint)
returns jsonb
language plpgsql
security invoker
set search_path=''
as $body$
declare
  v_event becoming_billing_internal.verified_events%rowtype;
  v_current_until timestamptz;
  v_until timestamptz;
begin
  if p_event_id is null then
    raise exception 'Verified payment event id required' using errcode='22023';
  end if;
  select * into v_event from becoming_billing_internal.verified_events
   where id=p_event_id for update;
  if not found then
    raise exception 'Verified event not found' using errcode='22023';
  end if;
  if v_event.fulfilled_at is not null then
    return jsonb_build_object('already_fulfilled',true,
      'event_id',v_event.id,'premium_until',v_event.granted_until);
  end if;
  -- A verified ledger entry is a prerequisite, not self-attestation.
  -- Atomic event-row lock makes webhook retries idempotent.
  insert into public.becoming_memberships (user_id)
  values (v_event.user_id) on conflict(user_id) do nothing;
  select premium_until into v_current_until from public.becoming_memberships
  where user_id=v_event.user_id for update;
  v_until:=greatest(now(),coalesce(v_current_until,now()))
        + case when v_event.period='monthly' then interval '1 month'
               else interval '12 months' end;
  update public.becoming_memberships
  set premium_until=v_until,premium_source='subscription',
      plan_tier=v_event.tier,plan_period=v_event.period,updated_at=now()
  where user_id=v_event.user_id;
  update becoming_billing_internal.verified_events
  set fulfilled_at=now(),granted_until=v_until
  where id=v_event.id;
  return jsonb_build_object('already_fulfilled',false,
    'event_id',v_event.id,'premium_until',v_until,
    'tier',v_event.tier,'period',v_event.period);
end;
$body$;

revoke all on function becoming_billing_internal.activate_verified_event(bigint)
 from public,anon,authenticated;
grant execute on function becoming_billing_internal.activate_verified_event(bigint)
 to service_role;
commit;

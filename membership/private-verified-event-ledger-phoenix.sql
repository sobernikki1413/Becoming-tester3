-- Phoenix Test only: private payment-verification ledger, NOT a checkout or activation flow.
-- A future trusted server webhook can record validated payment events here.
-- The browser must never write this table or receive provider credentials.
begin;
create schema if not exists becoming_billing_internal;
revoke all on schema becoming_billing_internal from public,anon,authenticated;
create table if not exists becoming_billing_internal.verified_events (
 id bigint generated always as identity primary key,
 provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,39}$'),
 provider_event_id text not null check (length(provider_event_id) between 4 and 240),
 provider_payment_id text not null check (length(provider_payment_id) between 4 and 240),
 user_id uuid not null references auth.users(id) on delete restrict,
 tier text not null check (tier in ('accessibility','standard','supporter')),
 period text not null check (period in ('monthly','annual')),
 amount_cents integer not null,
 currency text not null default 'USD' check (currency='USD'),
 verified_at timestamptz not null default now(),
 fulfilled_at timestamptz,
 created_at timestamptz not null default now(),
 constraint becoming_verified_event_once unique (provider,provider_event_id),
 constraint becoming_payment_once unique (provider,provider_payment_id),
 constraint becoming_verified_price_match check (
  (tier='accessibility' and period='monthly' and amount_cents=299)
  or (tier='accessibility' and period='annual' and amount_cents=1999)
  or (tier='standard' and period='monthly' and amount_cents=399)
  or (tier='standard' and period='annual' and amount_cents=2999)
  or (tier='supporter' and period='monthly' and amount_cents=699)
  or (tier='supporter' and period='annual' and amount_cents=4999)
 )
);
alter table becoming_billing_internal.verified_events enable row level security;
revoke all on becoming_billing_internal.verified_events from public,anon,authenticated;
revoke all on all sequences in schema becoming_billing_internal from public,anon,authenticated;
comment on table becoming_billing_internal.verified_events is
 'TEST ONLY. No live payment collection or entitlement activation. Populate only after trusted backend verifies the provider event and amount.';
commit;
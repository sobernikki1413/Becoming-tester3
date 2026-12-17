-- Phoenix Test ONLY, applied to Supabase project aqoaugennciniiwyduxd on 2026-12-17.
-- Approved 2026-12-16: a SINGLE Premium tier, recurring $6.99 monthly,
-- or one-time nonrenewing $59.99 for 12 months.
-- Historical 3-tier ledger price constraint no longer matches the catalog.
-- Confirmed the ledger held zero events before migration.
-- This CHECK does NOT verify receipts, payments, refunds, grants, or tax.
alter table becoming_billing_internal.verified_events
 drop constraint becoming_verified_price_match;
alter table becoming_billing_internal.verified_events
 add constraint becoming_verified_price_match check (
  tier='standard' and (
   (period='monthly' and amount_cents=699) or
   (period='annual' and amount_cents=5999)
  )
 );
comment on constraint becoming_verified_price_match on becoming_billing_internal.verified_events
 is 'Phoenix Test: approved single Premium at USD 6.99 monthly recurring or USD 59.99 annual one-time; does not validate provider receipts.';

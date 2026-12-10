# Becoming — Stripe + RevenueCat Sandbox Setup (Phoenix Test only)

Status: **prepared, not connected**. No live checkout, account keys, or RevenueCat product IDs have been configured. Do not enable checkout or webhooks while these are missing.

## Approved direction
- Website: Stripe Billing connected through RevenueCat Web.
- iPhone/Android: platform in-app billing through RevenueCat, with the same signed-in account ID.
- All three tiers grant the same `becoming_premium` entitlement; affordability tier is never an access distinction.
- Test 3-day no-card trial and free essential support remain separate from paid activation.

## Catalog
The six choices and their exact test amounts are recorded in `stripe-revenuecat-phoenix.config.json`. Product IDs in that file are **proposed internal slugs**, not real Stripe Price IDs or confirmed RevenueCat catalog identifiers.

## Safe account setup (requires account owner)
1. Create or select a **Stripe sandbox**; do not switch to live mode.
2. In RevenueCat create a **separate Phoenix Test project** and connect that Stripe sandbox. Stripe sandboxes need their own RevenueCat Stripe app install and web config.
3. Set up six sandbox recurring Stripe products/prices, import into RevenueCat, and attach all six to **one premium entitlement**.
4. Use the same Supabase signed-in user UUID as the RevenueCat App User ID, scoped to the Phoenix Test environment. Do not put service keys in the browser or repo.
5. Use RevenueCat's Stripe Billing integration; avoid building a parallel Stripe Checkout flow and conflicting subscription status source.

## Before any payment activation
- Webhook server endpoint must authenticate RevenueCat's webhook using its documented authorization/signature controls.
- Validate and reconcile events against RevenueCat's server API, sandbox/environment, known product IDs, user account, entitlement, purchase state, and expiration. The **browser must never submit a payment success assertion**.
- Handle payment success, renewal, cancellation, billing failure, expiration, refund, account transfer and out-of-order/duplicate events. A cancellation generally keeps access until the paid-through date; a refund may require earlier revocation.
- Use provider entitlement expiry (not simply adding a month/year to webhook arrival time) for renewal and expiry handling; reconcile from provider on account sign-in, not only webhooks.
- Store provider webhook/event ids idempotently in an internal ledger. Reject replay and unknown products.
- **Important:** `becoming_billing_internal.activate_verified_event` is a preliminary private manual-time extension function. It is NOT wired to provider webhooks and is not sufficient for production subscription lifecycle or expiry reconciliation.
- Existing trial, scholarship, gift and sponsored access need precedence rules before merging into paid access; preserve all earned data after expiry.
- Test with fictional accounts only and sandbox purchases. Do not touch live Becoming, production Supabase, or real member records.

## Existing safety gates
- `checkoutEnabled=false` and `webhooksEnabled=false` in sandbox config.
- `becomingMembershipMutationsEnabled=false` in Phoenix Test HTML.
- Legacy Cash App RPC execute privileges revoked from anonymous and signed-in client roles.
- No secret API key or webhook signing key stored in GitHub.

## Official references
- https://www.revenuecat.com/docs/web/integrations/stripe
- https://www.revenuecat.com/docs/web/web-billing
- https://www.revenuecat.com/docs/integrations/webhooks
- https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields

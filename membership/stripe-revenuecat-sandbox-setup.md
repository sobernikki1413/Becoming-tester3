> **Current approved pricing (December 16, 2026):** One Premium membership: $6.99/month (auto-renew) or $59.99/year (one-time, 12 months, no auto-renew). Separate sponsorship donations planned. The two former Stripe sandbox products — $3.99 monthly and $29.99 annual — are **inactive and obsolete** and must not be used for checkout. This supersedes old references below. Neither checkout nor live payment processing is enabled.

# Becoming — Stripe + RevenueCat Sandbox Setup (Phoenix Test only)

Status: **sandbox Stripe products and prices created December 17, 2026; not connected to checkout or RevenueCat**. No live checkout has been configured. RevenueCat Test Store configuration is recorded but not provider-verified. Do not enable checkout or webhooks while these are missing.

## Approved direction
- Website: Stripe Billing connected through RevenueCat Web.
- iPhone/Android: platform in-app billing through RevenueCat, with the same signed-in account ID.
- One Premium membership with two billing periods, no affordability-based price tiers. Sponsorship is a separate future program. Monthly recurring purchases can use RevenueCat's `becoming_premium` subscription entitlement; prepaid annual passes require **separate time-limited entitlement handling**, not a lifetime one-time entitlement.
- Test 3-day no-card trial and free essential support remain separate from paid activation.

**Tax pricing decision (Dec 16, 2026; compliance still unresolved):** applicable sales tax is added at checkout (tax-exclusive list prices of $6.99 / $59.99). Do not presume every purchase is taxable or that tax collection is authorized everywhere. Sandbox Stripe Tax settings were verified as `pending` (missing `head_office`) and tax registrations are empty; tax collection cannot yet be represented as configured. Confirm whether the business is registered or currently required to collect sales tax, select an appropriate Stripe product tax code, and review collection obligations before creating Stripe products/prices or enabling checkout.\n\n## Catalog
The two proposed choices and their exact test amounts are recorded in `stripe-revenuecat-phoenix.config.json`. Product IDs in that file are **proposed internal slugs**, not real Stripe Price IDs or confirmed RevenueCat catalog identifiers.

## Safe account setup (requires account owner)
1. Create or select a **Stripe sandbox**; do not switch to live mode.
2. In RevenueCat create a **separate Phoenix Test project** and connect that Stripe sandbox. Stripe sandboxes need their own RevenueCat Stripe app install and web config.
3. **Start with just two sandbox products**: monthly ($6.99, automatic renewal) and annual ($59.99, **one-time payment for 12 months, no automatic renewal**). Do **not** configure the annual pass as a recurring Stripe subscription.
   - Monthly: create a recurring monthly Stripe test price; import/configure it for RevenueCat's monthly `becoming_premium` subscription entitlement.
   - Annual: create a one-time purchase test price. **Do not attach it directly to the ordinary RevenueCat non-consumable/consumable premium entitlement**, because that can grant permanent access. The trusted Becoming backend must grant exactly 12 months based on a verified paid event and must enforce expiry. Check provider support for repeat purchases before finalizing the one-time product type.
   - Do not add more pricing tiers; keep one monthly and one annual membership.
4. Use the same Supabase signed-in user UUID as the RevenueCat App User ID, scoped to the Phoenix Test environment. Do not put service keys in the browser or repo.
5. Use RevenueCat's Stripe Billing integration; avoid building a parallel Stripe Checkout flow and conflicting subscription status source.

## Before any payment activation
- Webhook server endpoint must authenticate RevenueCat's webhook using its documented authorization/signature controls.
- Validate and reconcile events against RevenueCat's server API, sandbox/environment, known product IDs, user account, entitlement, purchase state, and expiration. The **browser must never submit a payment success assertion**.
- Handle payment success, monthly renewal, monthly cancellation, billing failure, expiration, annual one-time purchase, annual repurchase, refund, account transfer and out-of-order/duplicate events. Monthly cancellation generally keeps access until the paid-through date; a refund may require earlier revocation. An annual pass has **no renewal, subscription, or scheduled second charge**.
- Use provider entitlement expiry (not simply adding a month/year to webhook arrival time) for renewal and expiry handling; reconcile from provider on account sign-in, not only webhooks.
- Store provider webhook/event ids idempotently in an internal ledger. Reject replay and unknown products.
- **Important:** `becoming_billing_internal.activate_verified_event` is a preliminary private manual-time extension function. It is NOT wired to provider webhooks and is not sufficient for production subscription lifecycle or expiry reconciliation.
- Existing trial, scholarship, gift and sponsored access need precedence rules before merging into paid access; preserve all earned data after expiry.
- Monthly purchases renew unless canceled, with billing state and renewal dates verified by Stripe/RevenueCat. Annual purchases **never automatically renew** and may be repurchased only by a deliberate new checkout.
- Avoid treating annual pass status as a recurring subscription. A one-time purchase must NOT grant permanent premium privileges; the Becoming server determines the fixed twelve-month access window.
- Test with fictional accounts only and sandbox purchases. Do not touch live Becoming, production Supabase, or real member records.

## Sandbox inventory (verified from existing setup records)
- Old sandbox monthly: $3.99, product `prod_VnTWNdkpqzIQQo`, price `price_1UlsZDJ8wZEvAppjm3iYD58E`. **Inactive and obsolete**.
- Old sandbox annual: $29.99, product `prod_VnTa1Cva1qapNc`, price `price_1Ulsd0J8wZEvAppjwv5meBPa`. **Inactive and obsolete**.
- **New verified sandbox catalog (Dec 17):** $6.99 monthly recurring product `prod_VpLg58vqZGe3NS`, price `price_1UngymJ8wZEvAppjUx7el9ZO`; $59.99 one-time annual product `prod_VpLg6kR6IAptRN`, price `price_1UngyoJ8wZEvAppjWuM4KGXy`. Products and prices exist only in Stripe sandbox. They are not connected to checkout or RevenueCat. Do not reuse old prices or activate checkout.
- The user has not yet configured sales tax collection. Sandbox products/prices were created for testing with tax behavior unspecified and no automatic tax collection. Before real billing, confirm sales tax handling, tax-exclusive pricing, product tax classification, and applicable tax registrations; do not enable checkout until verified. Do not guess tax codes.
- The Phoenix Test backend must securely grant and revoke exactly 12 months of annual access without a second charge; simulated events alone are not provider integration tests.

## First two sandbox acceptance tests

1. **Monthly — $6.99**: fictional user buys once in Stripe sandbox; verify exact charge, entitlement, current paid-through date, a renewal event extending access only after confirmed payment, duplicate webhook idempotency, cancellation stopping future charges while preserving paid-through access, and eventual expiry. Test with sandbox-appropriate accelerated time/event simulations, but do not claim a real billing cycle was observed.
2. **Annual Pass — $59.99**: fictional user makes exactly **one non-recurring test payment**; server grants 12 months of Premium and retains its end date; verify there is **no subscription object, recurring invoice, scheduled payment or second charge**. At expiry the Premium access must stop unless another independent entitlement remains. The member may deliberately buy another annual pass; ensure a new purchase can succeed after expiration. Test expiry with an isolated time-controlled fixture or safe fictional account, not a live member.
3. For both, confirm receipts, account mapping, refunds, free features after expiry and correct status in the member dashboard.
4. **Do not create extra tier prices or enable checkout** until these two tests pass and the annual one-time product behavior is supported end-to-end.

## Existing safety gates
- `checkoutEnabled=false` and `webhooksEnabled=false` in sandbox config.
- `becomingMembershipMutationsEnabled=false` in Phoenix Test HTML.
- Legacy Cash App RPC execute privileges revoked from anonymous and signed-in client roles.
- No secret API key or webhook signing key stored in GitHub.
- The annual plan must have `autoRenew=false`, `purchaseKind=one_time`, `accessMonths=12`. The monthly plan has `autoRenew=true`, `purchaseKind=subscription`, `billingInterval=month`.
- No automatic one-time-to-lifetime entitlement mapping is allowed.

## Official references
- https://www.revenuecat.com/docs/web/integrations/stripe
- https://www.revenuecat.com/docs/web/web-billing
- https://www.revenuecat.com/docs/integrations/webhooks
- https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields
- https://www.revenuecat.com/docs/getting-started/entitlements
- https://www.revenuecat.com/docs/web/web-billing/product-setup

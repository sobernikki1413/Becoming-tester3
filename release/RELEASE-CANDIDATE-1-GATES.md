# Becoming — Release Candidate 1: fixed launch gates
Date: 2026-12-12
Scope: isolated Phoenix Test branch only. No live website, production backend, real Stripe charges, or real member records may be changed by this plan.

## Feature freeze
No new optional features, cosmetic redesigns, or unapproved community modules in RC1. Only defects that block safety, privacy, core support, billing, or store approval may extend this list.

## Already established — do not re-test without a regression reason
- Android test app compiled and user installed earlier test APK.
- User-confirmed Help Me Now and prayer text functional; prior journaling save/edit/delete successful.
- iOS simulator compiled, but physical iPhone remains untested.
- Basic RevenueCat Test Store monthly offering and annual consumable created; annual is not directly attached to indefinite Premium entitlement.
- Test SDK/account lifecycle and simulated membership lifecycle checks are not purchase validation.

## Billing verification progress — test code only
- Implemented a deterministic verified-event ledger calculator in `membership/entitlement-lifecycle-phoenix.mjs` with simulated monthly/annual periods, full-calendar-year expiry, duplicate/replayed event protection, refunded purchases, and account isolation.
- GitHub Actions Phoenix Test QA passed on run [49034519757](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49034519757).
- **This is not connected to server receipt verification, live SDK purchases, verified webhooks, StoreKit/Play Billing, or app membership status. This does not close launch gate #2.** Test checkout remains disabled.

## RevenueCat security work — December 12
- Added `membership/revenuecat-webhook-phoenix.mjs`: requires configured shared authorization plus raw-body HMAC signature and 5-minute freshness, validates a sandbox event and test-account identity, and rejects unknown/malformed input. **This code only authenticates; it never grants access.**
- Added `membership/revenuecat-subscriber-phoenix.mjs`: server-side read-only subscriber lookup for `becoming_premium` monthly access; rejects missing, indefinite, invalid, or wrong-product expiration. Does not treat annual consumables as indefinite entitlements.
- Synthetic tests for both in Phoenix QA run [49038882981](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49038882981) **passed**.
- **Not wired/deployed:** No authenticated webhook endpoint or database transactional event handler has been deployed. RevenueCat signing secret and webhook auth are not configured here, no production Apple/Google store transaction verified. Do not enable checkout or claim automatic real payment access updates.

## Finite remaining gates
1. **Privacy & account:** test a readable export and encrypted restore on real devices; verify deletion removes account and remote data without exposing another account. An export to unencrypted JSON was added in RC1, but is not yet confirmed on iPhone/Android.
2. **RevenueCat and payment lifecycle:** implement/verify native subscription purchases with Apple and Google sandbox, automatic renew/cancel/restore/refund, and server-side entitlement checks. Implement 12-month nonrenewing prepaid pass and deliberate repurchase without indefinite entitlement or recurring charge. Never enable checkout until all safeguards pass.
3. **Final binary:** reproducible locked dependencies, production release IDs/configuration only with owner authorization, Android signed AAB and iOS signed physical-device/archive artifacts. Do not package test backend as a store release.
4. **Physical-device acceptance:** preserve prior successful tests; run a focused real iPhone pass and regression of billing/export/deletion/offline/free Help Me Now. Confirm keyboard/accessibility and data isolation; device signoff.
5. **Store requirements:** publish approved privacy and support URLs, verify app privacy/data safety declarations, terms, store icon/screenshots/listing, reviewer test account and deletion path, required legal/compliance reviews and member billing disclosures.
6. **Owner-only final actions:** developer enrollment and identity verification; signing and platform account permissions; owner approves actual release candidate and store submission.

## Decision rule
No gate is called complete from static tests or simulator compilation alone. Keep failed gates as blockers, not feature requests. User only needs to perform steps that require her device, account access or approval.

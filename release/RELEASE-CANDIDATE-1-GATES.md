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

## Finite remaining gates
1. **Privacy & account:** test a readable export and encrypted restore on real devices; verify deletion removes account and remote data without exposing another account. An export to unencrypted JSON was added in RC1, but is not yet confirmed on iPhone/Android.
2. **RevenueCat and payment lifecycle:** implement/verify native subscription purchases with Apple and Google sandbox, automatic renew/cancel/restore/refund, and server-side entitlement checks. Implement 12-month nonrenewing prepaid pass and deliberate repurchase without indefinite entitlement or recurring charge. Never enable checkout until all safeguards pass.
3. **Final binary:** reproducible locked dependencies, production release IDs/configuration only with owner authorization, Android signed AAB and iOS signed physical-device/archive artifacts. Do not package test backend as a store release.
4. **Physical-device acceptance:** preserve prior successful tests; run a focused real iPhone pass and regression of billing/export/deletion/offline/free Help Me Now. Confirm keyboard/accessibility and data isolation; device signoff.
5. **Store requirements:** publish approved privacy and support URLs, verify app privacy/data safety declarations, terms, store icon/screenshots/listing, reviewer test account and deletion path, required legal/compliance reviews and member billing disclosures.
6. **Owner-only final actions:** developer enrollment and identity verification; signing and platform account permissions; owner approves actual release candidate and store submission.

## Decision rule
No gate is called complete from static tests or simulator compilation alone. Keep failed gates as blockers, not feature requests. User only needs to perform steps that require her device, account access or approval.

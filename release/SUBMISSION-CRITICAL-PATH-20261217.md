# Becoming — verified critical path to Apple / Google submission
**Audited December 17, 2026 — Phoenix Test branch only. This is the canonical current release blocker tracker.**
**NO store submission, payment activation, public deployment, production data changes, or signing authorized by this file.**
This tracker supersedes historical pricing, staging, and submission-readiness assertions in older documents; preserve historical drafts for audit.

## Locked launch scope
- Becoming, app ID `com.moonlitharbor.becoming` in **unreleased** production config.
- Premium on day one: USD **$6.99/month** recurring OR **$59.99 prepaid 12 months** without automatic renewal, plus permanently free Help Me Now and core free tools; **3-day no-credit-card trial**.
- Exactly one Premium tier; no older 3-tier model or $4.99/$39.99 amounts. No external-payments shortcut inside native stores contrary to store rules.
- Website and native apps must use one account identity and verified Premium access. The annual pass MUST expire and require deliberate repurchase.
- No optional feature expansion during release preparation.

## Verified as of this audit
- Phoenix Test SHA `5efb56af`: QA, Android debug APK build, unsigned release-format Android AAB build, and iOS **simulator-only** build all passed GitHub Actions.
- Production-capable Android signed-bundle workflow exists, **manual only**, and intentionally blocks Phoenix Test config before signing.
- Current production config contains approved identity but does not make the web assets or backend production-safe.
- Stripe **sandbox** $6.99 monthly / $59.99 one-time products exist; no live checkout, no confirmed real sandbox purchase or RevenueCat connection.
- Phoenix Test private billing RPC is service-role-only (anon/authenticated cannot call it); verified-events and paid snapshots both contained **zero rows** at the December 17 read-only audit.
- RevenueCat Stripe Marketplace app was installed in Becoming sandbox per owner, but **Continue** produced `This app created an error`; link is **not confirmed**. Do not treat installation as a working provider connection.

## Submission blockers — no percentages, no invented passes

| Gate | Exact acceptance criterion | Status / owner |
|---|---|---|
| A. Store-compliant billing | Native Apple StoreKit and Google Play Billing purchases tested via approved RevenueCat production/store configs; monthly renew/cancel/restore/refund, annual one-time 12-month expiry/repurchase; server verification updates same user | **BLOCKED**: connected-provider sandbox and mobile purchases unverified. Agent can prepare adapters and test suites; owner must grant console access/install sandbox builds. |
| B. Production backend | Confirm live site/project mapping; backup/migration; production RLS and cross-account privacy checks; deploy tested delete-account and billing/entitlement code with owner authorization | **BLOCKED**: current mobile source still targets Phoenix Test. Must not repoint without explicit migration approval. |
| C. Public disclosures | Approve and publish HTTPS privacy policy, support URL, external deletion request URL; test account deletion end-to-end; verify store health/privacy/data-safety questionnaire against final binary | **BLOCKED**: drafts only and end-to-end deletion not independently verified. |
| D. Signed production artifacts | Google Play developer account + verified app ID + secured upload keystore + **signed production AAB**; Apple Developer enrollment + distribution certificate, provisioning and signed **iOS archive** | **BLOCKED**: builds are unsigned/test-only. Do not upload Phoenix Test artifacts to stores. |
| E. Physical-device acceptance | Signed Android and iPhone build: Help Me Now without sign-in, offline behavior, breathing, sign-in, journaling, export/restore, account deletion, billing and accessibility tests with disposable users | **BLOCKED**: simulator and Android test APK successes do not prove this end-to-end. |
| F. Store listings/review | Real device screenshots, icons/feature graphic, privacy/deletion/support URLs, ratings/declarations, reviewer test login in private console only, final owner's release approval | **DRAFTED**, not approved/submitted. |
| G. Enrollment/test tracks | Play Console verification; test-track eligibility, any applicable closed-test requirement; App Store Connect/TestFlight setup, review metadata | **NOT CONFIRMED**. Store enrollments may require fees; do not incur fees without owner action. |

## What to do now (strict order)
1. **Agent:** Finish the submission safety audit, keep GitHub test CI passing, reconcile contradictory older pricing/launch documents; collect exact owner-only instructions from official consoles rather than guessing menus.
2. **Owner/agent together:** Diagnose and complete the **existing** Becoming sandbox's RevenueCat Stripe link without reinstalling or repeating menus. If provider app errors, capture the precise current screen or use official support; don't invent a working connection.
3. **Agent (with owner approval before live changes):** finish production-equivalent staging, account deletion/backup test and native app purchases. Verify no private data exposed; no live checkout or real charges.
4. **Owner:** Set up store enrollment/verification and secure signing material when finances and test readiness permit; Google closed testing can be started with a signed candidate, even while final launch materials are being refined.
5. **Agent and owner:** Pass physical-device release checklist, publish approved policy/support/delete pages, prepare real screenshots, and submit independently for review. Approval is decided by Apple and Google.

## Apple and Google purchase-rule check (December 17, 2026)
Digital Premium sold in native apps generally requires compliant Apple In-App Purchase and Google Play Billing; do not substitute a Stripe web-checkout button inside the native apps without a documented applicable exception. Apple recognizes nonrenewing subscription purchases; Google's catalog differs and the exact annual representation needs provider/store configuration testing.
- Apple: https://developer.apple.com/app-store/review/guidelines/
- Apple IAP formats: https://developer.apple.com/design/human-interface-guidelines/apple-in-app-purchase
- Google Play payments: https://support.google.com/googleplay/android-developer/answer/10281818
- Google Play subscriptions: https://support.google.com/googleplay/android-developer/answer/9900533
- Google billing tests: https://developer.android.com/google/play/billing/test/subscriptions

## Evidence vs readiness
**Green automated builds prove compilation and synthetic checks only**. They do not close A–G. Don't mark any owner-facing step complete until a traceable provider receipt, real-device pass, published URL, signed artifact or store-console verification exists.

> **CURRENT SUBMISSION STATUS — December 17, 2026:** See [`SUBMISSION-CRITICAL-PATH-20261217.md`](SUBMISSION-CRITICAL-PATH-20261217.md) for the authoritative launch blockers and current $6.99/month, $59.99/12-month nonrenewing pricing. This older document retains historical details and must not be used as the current purchase, submission, or production-deployment instructions. No release authorization is implied.

# Becoming — store submission handoff pack
Prepared 2026-12-16. Draft only; not an assertion that Becoming is approved for submission.

## Verified automated checks (GitHub Actions, 2026-12-14)
- Phoenix Android debug APK: SUCCESS (run 49336256561)
- Phoenix Android unsigned release-format AAB: SUCCESS (run 49336256498)
- Phoenix iOS simulator compilation: SUCCESS (run 49336256511)
- Phoenix Test QA: SUCCESS (run 49336256487)
All correspond to commit 26887ae6cf5d6f6a58c8fdded744010556d53935. They do not prove production packages, end-to-end device functionality, or paid subscriptions.

## Store identities (approved, staged only)
- Customer-facing app name: Becoming
- Android application ID: com.moonlitharbor.becoming
- Developer display-name intent: Moonlit Harbor Studios, subject to availability and identity verification under individual enrollment.
- Current test package and production configuration must remain separate.

## Google Play listing
- Short and full description: release/google-play-listing-draft.md
- Category candidate: Health & Fitness
- Suggested screenshot sequence (actual device screenshots only):
  1. Home with Help Me Now entry — “Support when you need it”
  2. Breathing session — “Find a calmer moment”
  3. Spending-urge tool — “Pause before a purchase”
  4. Daily reflection — “Check in without pressure”
  5. Progress or personal goals — “Notice your growth”
Verify each depicted feature works in the signed candidate, with no private user data in screenshots.

## Reviewer notes draft (adapt after production build)
Becoming is a recovery and wellness self-help companion that includes tools for immediate self-help, reflection, spending urges, and personal growth. It does not provide emergency response, therapy, or 24/7 clinical counseling. Some experiences may require an account to save personal records, while basic Help Me Now support should be accessible before sign-in. Provide the reviewer with a disposable verified test account through the private store-console review credentials field—not in this public repository. Include instructions for navigating More > Account > Delete account. Disclose the exact features and billing behaviors present in the final build, not planned ones.

## Required before either submission
- Approved public HTTPS privacy-policy URL and external account-deletion request page; validate service-side erasure, any retention exceptions, and actual data sharing.
- Support contact verified and accessible to reviewers.
- Real Android acceptance pass: sign-in; Help Me Now without sign-in; breathing Stop; saved check-in/journal; spending urges; offline; export/restore; account deletion on disposable user; another account unaffected.
- Real iPhone acceptance pass on signed device build; simulator success alone insufficient.
- Actual store-compliant subscriptions and one-time annual access: Google Play Billing and Apple IAP rules, backend verified receipt/entitlement sync, refunds, cancellations, and restoration. If not built, do not advertise or sell premium.
- Secure release signing: keep keystore, passwords and upload key offline-backed-up and in protected secrets, never Git committed.
- Create and verify store accounts, age ratings, health declarations, app privacy/data safety details.
- Google Play personal accounts created after 2023-11-13 generally need 12 opted-in testers for 14 continuous days before production access.
- Approved screenshots, icon, feature graphic for Google Play, Apple screenshot sizes, reviewer test notes.
- Owner sign-off of final binaries and public claims.

## Enrollment costs (US list prices, verify at purchase)
- Google Play Console: $25 one-time.
- Apple Developer Program: $99/year.
- Both combined first-year enrollment: $124, excluding taxes, financial/legal obligations, and any service fees.

## Owner-only next actions
1. Enroll Google Play personal developer account when ready, complete identity/device verification, start closed testing once the signed AAB is ready.
2. Enroll Apple Developer Program when ready; finish iOS signing/device tests and App Store Connect setup.
3. Privately supply necessary signing/verification credentials only through secure platform mechanisms. Do not paste passwords, keystores, or test-user login details into public GitHub files.

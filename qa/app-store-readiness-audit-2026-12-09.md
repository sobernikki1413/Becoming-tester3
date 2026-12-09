# Becoming — App Store release-readiness audit (Phoenix Test)

Date: 2026-12-09. Scope: repository `sobernikki1413/Becoming-tester3`, test branch `mobile-phoenix-test-20261203`. This is an initial SOURCE-CODE audit, not an end-to-end device test, and not a production deployment.

## Verified from current test branch

- Capacitor configuration exists: `appId=io.becoming.recovery.phoenixtest`, `appName=Becoming Test`, `webDir=www`. **These are QA identifiers, not store-release identifiers.**
- `index.html` references Phoenix Test backend `aqoaugennciniiwyduxd`. Existing test scripts assert the production backend is not bundled.
- Restored original prayer collection: five free prayer texts bundled (#3/#5/#7/#11/#40), other 49 held in the protected Phoenix Test database and read through `becoming_read_member_prayer` RPC. Prior testing verified 54 manuscript matches; positive access with a real eligible test account remains **unverified**.
- Ocean Sounds controls and Web Audio logic exist, but real device audio and background behavior are **not tested**.
- Token legibility / no-overlap CSS guard exists, but full visual validation on real phone screens is **not tested**.
- Test scripts exist for smoke, configuration, prepared bundle, and prayer access/reader mocks; GitHub workflow exists. Successful GitHub Actions run and completed mobile preflight are **not verified**.
- On 2026-12-09, two outdated Wellness descriptions falsely saying prayers were not implemented were corrected in the test branch only.

## Confirmed release blockers

1. **Membership lifecycle disabled:** `const becomingMembershipMutationsEnabled=false;` disables trial and cancellation actions in test code. Before release, membership flows and store-compliant mobile billing must be safely designed, implemented, and tested; never just flip this flag on without a payment and authorization audit.
2. **Community incomplete:** More page explicitly says peer rooms and meetings are not available in the preview. User must choose to implement and safety-test them, or accurately stage/disclose a smaller initial release.
3. **Premium personal-prayer workflow incomplete:** Prayers screen explicitly states premium creation/editing rules still need membership integration.
4. **Native release build incomplete or unverified:** Android/iOS store-ready signed release artifacts, real-device testing, final app identity, icons and screenshots are not verified. Current Capacitor identifiers explicitly say Test / phoenixtest.
5. **Account / access acceptance tests incomplete:** Real authenticated eligible test-user sign-in and opening a premium prayer through the UI remain unverified; so do free, trial, sponsored, scholarship, expiry and account-switching end-to-end paths.
6. **Release safety/compliance unchecked:** Admin isolation, account deletion, privacy disclosures and policies, journal/sync/restore integrity, reporting/block tools, crisis resources, accessibility, and store payment requirements need dedicated verification.
7. **Prior reported issues need hands-on retest:** Token overlap, page completeness, favorites and deep links, ocean sounds. Presence of code/CSS is not evidence these are working on devices.

## Recommended execution order

A. Run `npm run test:preflight` from a checked-out test branch in a Node environment, record full result and fix failures.
B. Finish isolated Auth and membership/test-eligibility integration and verify both allow and deny paths with fictional test users.
C. Run structured UI/device regression across all screens, focusing on navigation, save/sync/restore, token readability, favorites, ocean audio, immediate support, accessibility, and app lifecycle.
D. Close or stage incomplete Community and premium tools, with accurate descriptions of what ships.
E. Review payment/store compliance, user privacy/age rating and app account policies.
F. Configure non-test release identities, signing and builds, beta test on Android/iOS, then submit only after release gates pass.

## Guardrails

Do not change production site, real user accounts/data, payments, or release binaries without user authorization. This audit does **not** establish App Store approval readiness and does **not** assert a successful workflow run.

## Membership RPC inspection — December 9, 2026

Read-only Phoenix Test query confirmed:

| Required RPC | Installed | Authenticated EXECUTE | Anonymous EXECUTE |
|---|---|---|---|
| `becoming_has_premium_access()` | Yes | Yes | No |
| `becoming_read_member_prayer(integer)` | Yes | Yes | No |
| `becoming_start_trial()` | Yes | Yes | No |
| `becoming_my_membership_status()` | **No** | No | No |
| `becoming_cancel_manual_membership()` | **No** | No | No |

The UI has a read-only fallback via `becoming_has_premium_access()` when membership status fails, but it cannot show accurate subscription/trial dates without the missing function. The trial/cancel buttons are explicitly disabled in the test build; keep them disabled. No account records or memberships were changed in this inspection. The trial function is SECURITY DEFINER, uses `auth.uid()` and implements a three-day trial; a proper code-security and end-to-end test must precede enabling UI. The existing cancel copy references historical manual Cash App membership and requires review against the latest pricing and mobile app purchase rules.

**Next engineering unit:** Design and review a narrowly scoped member-owned status RPC and a compliant cancellation pathway. Do not silently install or enable anything that changes actual member entitlements or billing. A read-only repeatable check is in `qa/membership-read-only-readiness.sql`.

## Membership status function installed — December 9, 2026 (Phoenix Test)

- Added owner-scoped, SECURITY INVOKER, read-only `public.becoming_my_membership_status()` returning `trial_started_at`, `trial_ends_at`, `premium_until`, `premium_source`, and computed `trial_used`. No member records were created, edited or deleted.
- Confirmed authenticated EXECUTE allowed, anonymous EXECUTE denied, and RLS membership ownership policy is active.
- Real DB tests: no identity returns no status; a fictional UUID without membership returns no status and no premium eligibility.
- Added the SQL migration to `qa/member-owned-status-rpc.sql` and static regression checks in `scripts/check-test-config.mjs`.
- **Still not done:** positive signed-in member acceptance test, cross-account real sign-in checks, live trial activation, billing and cancellation; the membership-status function does not change payments. Do not enable the trial/cancellation buttons or touch the production site.

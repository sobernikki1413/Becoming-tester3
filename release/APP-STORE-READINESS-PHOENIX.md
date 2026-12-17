> **CURRENT SUBMISSION STATUS — December 17, 2026:** See [`SUBMISSION-CRITICAL-PATH-20261217.md`](SUBMISSION-CRITICAL-PATH-20261217.md) for the authoritative launch blockers and current $6.99/month, $59.99/12-month nonrenewing pricing. This older document retains historical details and must not be used as the current purchase, submission, or production-deployment instructions. No release authorization is implied.

# Becoming — App Store launch readiness (Phoenix Test planning and QA)

Updated: 2026-12-12. **Not a declaration of release readiness.** Only work in `mobile-phoenix-test-20261203` and isolated Phoenix Test resources unless the owner expressly authorizes deployment. Live website, live Stripe, production Supabase and real members are out of scope.

> **Current pricing supersession — 2026-12-16:** The historical $4.99 / $39.99 amounts below are obsolete. Current owner-approved direction is **$6.99/month recurring** and **$59.99 one-time for 12 months without renewal**, plus applicable sales tax at checkout where legally required. The Phoenix Test configuration and pricing checks reflect these amounts. No purchase is enabled and real provider products have not been created. This older audit section is retained as historical context, not a current launch plan.

## Owner's goal
Prepare a functioning release-quality iOS app, Android app and website so that the remaining owner steps are developer-account enrollment/payment, identity and business verification, required store testing, and final review/submission. Store approval cannot be guaranteed, and store-related tasks cannot all be completed before developer accounts exist.

## Approved pricing direction (proposal to validate before launch)
- Single monthly Premium subscription: USD 4.99, recurring until canceled.
- Single annual Premium pass: USD 39.99, a single payment for 12 months, **no automatic renewal**; end-date enforced on the backend, purchase can be repeated deliberately.
- Free 3-day no-card trial and permanently free essential recovery support.
- Separate optional Sponsor a Year donations: arbitrary amount or an annual pass contribution; application honors self-attested financial hardship, stays active, may reapply in future, paused while actively paying, private 7-day winner claim and transparent public aggregated progress. **Do not enable giveaways/donations until legal, payment, data-retention and accounting checks are complete.**
- Previous three-tier prices are retired in planning. The Stripe sandbox contains inactive old $3.99/month and $29.99/annual products; do not reuse them. New $4.99/$39.99 Stripe and platform store products are NOT yet configured.

## Verified / partial
- Phoenix Test Stripe sandbox connected and separate from live Stripe.
- Read-only membership status, membership private ledger, test account/trial and limited prayer gating tested earlier in Phoenix Test. These do not prove paid checkout or store production readiness.
- Configuration and simulated membership lifecycle assertions now use $4.99 and $39.99; no real payment events tested.
- Checkout and webhook activation flags remain disabled; revenuecat IDs null.

## Native build audit — December 12, 2026
- Confirmed: `package.json` has Capacitor 8.6.0 and helper commands `cap:add:android`, `cap:add:ios` and `cap:sync`.
- Confirmed: `capacitor.config.json` identifies an isolated `Becoming Test` app at `io.becoming.recovery.phoenixtest`.
- Confirmed: `.gitignore` excludes `android/`, `ios/` and `www/`; no `android/app/build.gradle` or `ios/App/App.xcodeproj/project.pbxproj` was present at the checked branch paths. Native project directories must be generated, signed, tested and versioned/produced reproducibly before store submission.
- Confirmed: no committed `package-lock.json`; reproducible dependency locking remains an unresolved release gate.
- Confirmed: existing workflow `phoenix-test-qa.yml` only runs Node-based static checks; passing it does **not** establish a native app build or on-device success.
- **Verified Android build success:** `.github/workflows/phoenix-android-debug.yml` run [49016639947](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49016639947) completed successfully and uploaded `becoming-phoenix-android-debug` artifact (ZIP containing an APK); no store signing, physical-device runtime testing or release AAB yet.
- Added `.github/workflows/phoenix-ios-simulator.yml` to compile an **unsigned iOS simulator build** using macOS/Xcode and Phoenix Test code. This is not an App Store IPA, a physical-device build, or signed distribution artifact. Store submission will still require Apple developer enrollment and signing; iOS compilation status must be checked separately.
- Android/iOS published releases must use final production app identities, not the `.phoenixtest` identifier.

## Subsequent build checks
- Added `.github/workflows/phoenix-android-bundle.yml` to compile an **unsigned Android release AAB** from the isolated Phoenix Test web app. GitHub Actions run [49016975477](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49016975477) was started; result was not yet verified. This is **not** signed or ready for store upload and uses the test-only app ID.
- The iOS simulator build run [49016850860](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49016850860) remained **queued** when checked; no iPhone build success can be claimed yet.

## Latest verification — December 12, 2026
- Membership QA succeeded again on GitHub Actions run `49017416510` after the two-price UI update; checkout remains disabled.
- Android debug APK workflow completed successfully again on run `49017283748` (test only).
- First iOS simulator compilation run `49017283753` failed because CI specified CocoaPods workspace `ios/App/App.xcworkspace` while Capacitor 8 generated an SPM Xcode project. Fixed CI command to use `-project ios/App/App.xcodeproj` in commit `1e201a85f9b928eeae33abda304e0e35681e9152`; rerun `49017416548` started but result not verified yet.
- Android unsigned AAB run `49017283783` remained compiling at last check; do not claim a release AAB exists.

## Android release-format compilation verified
- GitHub Actions run [49017283783](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49017283783) completed successfully and uploaded the **becoming-phoenix-unsigned-android-aab** artifact. It is a test-only unsigned AAB with a Phoenix Test app ID, not a Play Store upload-ready signed release.
- The earlier Android debug APK build also passed. Physical-device acceptance, release identity, keystore signing, Play Console configuration and billing verification remain open.
- **Verified iOS simulator build success:** corrected workflow run [49017416548](https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49017416548) completed successfully and uploaded `becoming-phoenix-ios-simulator` artifact. It is **unsigned**, simulator-only, and not an iPhone physical-device or App Store submission build.

## Release blockers: confirm by real tests (not assumed complete)
1. **Native projects/builds:** audit current repository; establish reproducible Android release AAB and iOS archive or equivalent store-compliant build pipeline; verify signing, provisioning, bundle/package IDs and device installation. A web/PWA shell is not a native app submission artifact.
2. **Critical recovery features:** verify every promised launch feature (free Help Me Now, breathing/grounding, coping plans, prompts/journals, privacy, accessibility, save/edit/delete, reminders, offline support), no placeholders, broken navigation, overlapping graphics or absent prayer content.
3. **Accounts/data:** sign up/in/out/recovery, privacy/RLS, export/delete, backup/restore, conflict/offline cases, no cross-user leakage.
4. **Payments:** separate Stripe sandbox, RevenueCat test, Apple/Google native in-app product flows; server-verified webhook handling, cancellation, renewal, annual one-time expiry, refunds, delayed/duplicate events, entitlement reconciliation; verify free support remains accessible after expiry. **Store billing rules apply to digital Premium in native apps; do not simply link users to web checkout without policy review.**
5. **Community:** moderation/report/block/mute, user-generated content safety and privacy; do not imply constant monitoring. Defer unsupported or unsafe features rather than shipping placeholders.
6. **Legal/compliance:** clear privacy policy, terms, account deletion, health/recovery disclaimers, age/content ratings, store data safety/privacy labels; South Carolina business/tax questions and sponsorship-drawing legal review. No promises donations are tax-deductible unless supported.
7. **Store assets:** final app name, logo/icon, splash, screenshots for each device, localized listing, support/contact website, test/reviewer account and review notes. Avoid mock screenshots presented as functional features.
8. **QA:** iPhone + Android physical-device testing, slow network/offline, reduced motion/screen readers, store sandbox purchase/restore, security review and accessibility checks. Track regressions and exact release candidate commit.
9. **Account owner external steps:** enroll in Apple Developer Program (currently USD 99/year) and Google Play Console (USD 25 one-time); complete identity/business verification, legal agreements, banking/tax details and platform billing configuration; Google Play newer personal accounts may require a 12-tester/14-day closed test. Platform policies and fees must be rechecked at submission.
10. **Release gates:** owner approves final builds and published terms, testers pass, store consoles configured, submit for review. Store approval and timing are outside app-builder control.

## Working order
A. Audit native app repository/build capabilities and identify actual missing code.
B. Complete critical feature and security fixes on test branch.
C. Configure revised store-compatible memberships in test environments, then end-to-end acceptance.
D. Build and test native artifacts, write store metadata/assets, and prepare review package.
E. Only with owner approval and legal/testing gates satisfied, go live and submit.

Official guidance:
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/help/account/membership/program-enrollment/
- https://support.google.com/googleplay/android-developer/answer/6112435
- https://support.google.com/googleplay/android-developer/answer/14151465

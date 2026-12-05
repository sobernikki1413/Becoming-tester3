# Becoming — Post-fix QA and Android test-readiness checklist

**Updated:** 2026-12-05
**Repository:** `sobernikki1413/Becoming-tester3`
**Branch:** `mobile-phoenix-test-20261203` — **test branch only; not live**
**Baseline audit:** `Becoming-QA-Report.md`, Hex read-only audit of snapshot `438a0a276be00646b4807e51316ad9d9da7e32e4`.
**Latest reviewed development changes:** through `36cd46e4` (session validation and account-switch safeguards).

## Release decision

**HOLD public release / do not collect real recovery records as part of this test.**
Source-level changes below are **not** proof of live authentication, backend isolation, successful device operation, or secure local storage. No real-account or database testing was performed in preparing this checklist. Do not create accounts without explicit authorization; use only fictional data if authorization is later granted.

Legend:
- **Code changed, verification pending:** Implementation committed; static checks or isolated simulations do not close the original defect without a fresh browser/device test.
- **Still open:** Missing capability, security limitation, or required verification.
- **Not implemented:** Approved scope not yet present or incomplete.

## Hex QA issue register

| ID | Severity | Current disposition | Specific verification still required |
|---|---|---|---|
| QA-01 | High | **Code changed; partial** — signed-out local Help Me Now, public app shell and offline return-visit caching added | Cold first-visit **website** offline still unsupported; Android cold offline launch, tools independent of auth/CDN, guest crisis notice and five **full approved prayer texts** not verified |
| QA-02 | High | **Code changed** — reset urge state at start | Run two consecutive urge sessions: choose Comfort in first; choose Skip in second; confirm no old answer |
| QA-03 | Medium | **Code changed** — Stop Breathing inside urge tool | Press Start/Stop/Continue on phone and keyboard; verify step remains open |
| QA-04 | High | **Code changed** — removed forced display and uses CSS layout | Rotate Android/iPhone landscape ↔ portrait, 320–430px, zoom, on-screen keyboard; assert no 200px panel |
| QA-05 | High | **Code changed** — reset Back link, correct autofill, recovery priority and sign-out after reset | Test real email link, success, expired/invalid code, Android WebView and iOS redirect handling |
| QA-06 | High | **Code changed** — immediate local privacy lock and sign-out path | Simulate failed sync, sign-out, app reopen, account switch, recovery of pending records |
| QA-07 | High | **Partially changed** — nav current state, focus, some labels, phase announcements and reduced motion | Keyboard, VoiceOver, TalkBack, screen-reader labels (including restore picker), crisis support links, small text/contrast and focus after dialogs |
| QA-08 | Medium | **Code changed** — real Cash App URLs/payment RPCs removed from test `index.html` | Reinspect all published/test resources, payment-related navigation and buttons; ensure no live payment is possible |
| QA-09 | High | **Partially changed** — draft clearing, privacy lock, account-scoped caches, cleanup of synced cache on sign-out | **Unsynced entries remain plaintext in localStorage; no device encryption**. Validate browser/device account boundaries and backup handling |
| QA-10 | High | **Partially changed** — recovery routing, confirmation guard, registration and session rechecks | HTTPS redirects, Android App Links, iOS Universal Links, real confirmation/reset callback routing and expired sessions NOT tested |
| QA-11 | High | **Partially changed** — restore previews and safer conflict review; never blindly merge different JSON arrays | Multi-section restore/clear operations remain nontransactional; no stable entry IDs or tombstones. Test simulated failure/retry and backups |
| QA-12 | High | **Still open** — deployed tenant isolation/RLS, age safeguards and ownership policies not validated | Authorized isolated security review of Phoenix Test policies, owner-only reads/writes, admin privileges, age enforcement; **no database modifications without separate approval** |

## Approved scope still not ready

1. **Faith and prayer content:** 54 approved **full-text** prayers and five guest full-text prayers (#3, #5, #7, #11, #40) are not in the current preview merely because prayer titles are searchable. Preserve exact approved texts.
2. **Privacy and deletion:** Full account deletion, retention transparency, user-facing privacy disclosure and protected/export security are incomplete; clearing entries is not account deletion.
3. **Native packaging:** No validated Android/iOS artifact, native link registration, install/upgrade behavior, screen-reader checks, or production-safe configuration signoff.
4. **Payments/entitlements:** Real payment actions intentionally removed from this test branch; current flexible annual pricing is **provisional** and must not be represented by outdated monthly checkout.
5. **Offline and storage:** Local guest Help Me Now is available in packaged source but cold offline web visits differ from bundled native installs. Private records and pending changes have not been secured with encryption at rest.

## Pre-Android preparation (no build/deployment authorized by this checklist)

**A. Local source checks — safe to run on a checkout of this test branch**
- `npm run check:test` — static Phoenix Test backend/Capacitor config assertions.
- `npm run test:smoke` — syntax smoke plus fictional local privacy-regression fixtures.
- `npm run prepare:web` — creates the local web bundle; verify it does not accidentally include live credentials or payment URLs.
- Check dependency versions and lockfile; do not publish/merge or enable Pages from this branch.
- Distinguish a passing static check from a successful Android or iPhone runtime test.

**B. Browser regression cases using simulated/fictional data only**
- Guest Help Me Now without SDK, under network failure, after reloading and after a prior cached online visit.
- Two-session urge reset, Start/Stop breathing, grounding, keyboard focus and navigation.
- Orientation/viewport transitions, 200% text zoom, portrait/landscape, reduced-motion.
- Unconfirmed account cannot display private records; verified status allowed only for the same member.
- Recovery event cannot expose dashboard; invalid reset link must not authorize password changes.
- Double signup-submit sends one request; navigation away from form prevents stale result from changing UI.
- Cross-account sign-in switch clears former private view; sign-out while offline/pending locks immediately.
- Synced cache removed on sign-out; pending and corrupted queues preserved without removing other accounts.
- Backup partial/merge conflict, simulated write failure, and restoration protection.

**C. Android device matrix — only after explicitly authorizing a test build**
- Fresh installation offline: guest help opens without login; inspect packaged assets with airplane mode.
- Open/close app, background/foreground, force-stop, orientation changes, keyboard, system Back.
- Narrow screen and accessibility text size; TalkBack reads navigation, controls and statuses.
- Approved *fictional* account: signup, email confirmation, login, password reset, session expiration, lock/sign-out, pending sync, restore.
- Browser-to-app email link routing and expired-link fallback.
- Validate no real Cash App/payment path and no production backend reference in the artifact.
- Document device make/model, Android version, build hash, steps, observed/expected behavior and screenshots **without personal recovery content**.

**D. iPhone-specific verification — separate, uncompleted gate**
- Safe-area, keyboard, dynamic type, VoiceOver, offline cold start, background/foreground, iOS Universal Links and auth callback.
- Do not infer an iPhone pass from a WebKit desktop simulation or Android success.

## Evidence policy / safety boundaries

- The original Hex report inspected snapshot `438a0a2`, not the current branch after fixes.
- Several committed fixes received JS syntax checks and isolated simulated fixtures; **no new real-device or Supabase auth test was run** here.
- **No test accounts**, member data, Supabase changes, purchases, native builds, deploys, or main/live branch edits are authorized by this checklist.
- Do not accept payments or invite public users until security, privacy and release blockers have passed separate review.

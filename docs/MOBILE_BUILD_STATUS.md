# Becoming — Mobile beta setup

**Branch:** `mobile-phoenix-test-20261203` (not deployed).

**Completed:** Isolated web source using Phoenix Test API; username + 13+ self-attestation in signup; Capacitor v8 test configuration and static guards.

**To use locally (Node.js, npm, Android Studio / macOS Xcode where relevant):**
1. `npm install` — generates a lockfile; commit it before any release build.
2. `npm run test:preflight` — checks test configuration, JavaScript syntax and fictional privacy fixtures.
3. `npm run prepare:web` — stages `index.html`, public assets and `sw.js` into `www/`.
4. `npx cap add android` (Android) and/or `npx cap add ios` (macOS).
5. `npm run cap:sync`, open projects in Android Studio/Xcode.

**Not production-ready:** Signup email redirects not configured/tested; no dummy account created; no devices tested; no native projects compiled. Guest Help Me Now is now self-contained in the locally packaged index.html and does not require the external Supabase SDK to launch. The optional browser service worker caches public app shell files only, after an initial successful online visit; a cold first-time offline website visit is not supported. Offline login, private records, and the five approved full prayer texts remain incomplete. Verify actual Android airplane-mode cold launch and browser revisit offline before release. Public Help Me Now, record encryption, teen privacy safeguards, and payments need further implementation and testing before beta invitations.

**Safety:** Do not merge this branch into main. Do not copy real user data, run payment tests, or publish this test application. App ID and name are test-only placeholders.

## December 5 source review

- Confirmed the main HTML inline scripts parse and the testing source references Phoenix Test, not the production Supabase URL.
- Added a single preflight command (`npm run test:preflight`) and static assertions preventing live Cash App links and payment RPCs from entering a test package.
- Fixed local web packaging to include `sw.js`, the public-only offline browser shell worker. It does **not** cache private recovery records.
- Verified package script names and code/fixture markers through source inspection. Full npm execution in a local repository checkout has **not** been performed here; this is not a native build or a device pass.
- Remaining blockers: email redirect delivery, authorized fictional signup/restore tests, RLS/policy review, encryption/privacy limitations, Android/iPhone real-device verification and approved full-text prayer content.
- Never deploy this branch or use real member records. Public release remains on hold.

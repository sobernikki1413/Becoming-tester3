# Becoming — Mobile beta setup

**Branch:** `mobile-phoenix-test-20261203` (not deployed).

**Completed:** Isolated web source using Phoenix Test API; username + 13+ self-attestation in signup; Capacitor v8 test configuration and static guards.

**To use locally (Node.js, npm, Android Studio / macOS Xcode where relevant):**
1. `npm install` — generates a lockfile; commit it before any release build.
2. `npm run check:test`
3. `npm run prepare:web`
4. `npx cap add android` (Android) and/or `npx cap add ios` (macOS).
5. `npm run cap:sync`, open projects in Android Studio/Xcode.

**Not production-ready:** Signup email redirects not configured/tested; no dummy account created; no devices tested; no native projects compiled. Guest Help Me Now is now self-contained in the locally packaged index.html and does not require the external Supabase SDK to launch. The optional browser service worker caches public app shell files only, after an initial successful online visit; a cold first-time offline website visit is not supported. Offline login, private records, and the five approved full prayer texts remain incomplete. Verify actual Android airplane-mode cold launch and browser revisit offline before release. Public Help Me Now, record encryption, teen privacy safeguards, and payments need further implementation and testing before beta invitations.

**Safety:** Do not merge this branch into main. Do not copy real user data, run payment tests, or publish this test application. App ID and name are test-only placeholders.

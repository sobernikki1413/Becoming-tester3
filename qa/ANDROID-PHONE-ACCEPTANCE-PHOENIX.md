# Becoming Phoenix Test — Android physical device acceptance pass

**Scope:** Isolated Phoenix Test only (`io.becoming.recovery.phoenixtest`), test users and no real financial information. No modifications to production, live website, Stripe, or member records. **This is a checklist, not evidence tests passed.**

## Installation

1. Download the most recent successful **Becoming Phoenix Android Debug Build** artifact from GitHub Actions, using the exact run and `becoming-phoenix-android-debug` artifact. Sign in to GitHub if prompted.
2. Extract its ZIP and locate `app-debug.apk`. On an Android test phone, install the APK; Android may require temporary permission for installations from that source. Only grant that permission for this known test APK, then revoke it afterwards.
3. Keep your normal production app/data separate from the **Becoming Test** app. The app points only to the Phoenix Test Supabase backend. If the device warns that the APK is untrusted, do not bypass warnings you don't understand.
4. If you only have an iPhone available, skip this test: the Android APK will not work on iOS. The current iOS artifact is simulator-only and cannot be installed on an ordinary iPhone.

## Quick acceptance pass — use fictional information

Record **PASS**, **FAIL**, or **NOT TESTED** for each; note device model, Android version, build run, and failure details/screenshots. Do not upload passwords, personal recovery records or real payment details.

- [ ] APK installs, **Becoming Test** opens, no blank/blue screen and basic navigation remains readable.
- [ ] Sign in with a separate **fictional Phoenix Test account**; sign out and back in. Never use your live account.
- [ ] From the signed-out screen, open **Help Me Now** and confirm breathing/grounding are accessible without payment.
- [ ] Run breathing for a short session; pause, resume, and stop. Instructions remain readable without motion.
- [ ] Open Wellness and ocean sounds; test on/off and confirm sound stops when leaving Wellness.
- [ ] Open Reflections, create a fictional entry, reopen, edit, then delete it. Check no text is lost unexpectedly.
- [ ] Test navigation to **My Days**, **My Growth**, **More**, and **Meet Nikki**.
- [ ] Verify **five free prayers** open and premium prayer gating shows the correct state for the test account.
- [ ] Open Membership; only **$4.99 monthly** and **$39.99 one-time annual** appear; annual states no automatic renewal; **no checkout button or real payment**.
- [ ] Lock/privacy controls hide sensitive fields. Rotate device and verify no overlapping Phoenix tokens/cards, clipped buttons or inaccessible content.
- [ ] Turn off Wi-Fi and mobile data briefly; verify basic offline support tools, then reconnect. Do not test emergency-resource access while offline.
- [ ] Switch between apps and return; check unsaved-entry warnings, privacy, and account state.

## Outcome

**No physical-device results have been reported yet.** Any failure should be logged in the QA test branch, resolved and retested. Static tests and successful compilation do not establish functionality or release approval.

GitHub APK run: https://github.com/sobernikki1413/Becoming-tester3/actions/runs/49017283748

After Android physical-device acceptance, the next owner-independent development block is store billing sandbox integration; actual iPhone device tests require a properly signed iOS build and device provisioning.

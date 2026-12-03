# Becoming — Phoenix Test mobile development branch

This branch is **NOT** the public/live website. Do not merge it into `main` or enable GitHub Pages from this branch without an explicit separate launch decision.

## Prepared (December 3, 2026)

- Copied existing Becoming website code to this isolated branch.
- Replaced the original Supabase URL and client publishable key with **Becoming Phoenix Test** project credentials.
- Added a chosen display name and 13+ age self-confirmation to the signup form. No legal name or date of birth requested.
- Phoenix Test profile trigger/schema were adjusted to accept these fields (separate test database only).

## Not yet verified

- Actual registration, email confirmation, sign-in, and saving records against test project.
- Mobile build (Android Studio / Xcode / Capacitor) and store eligibility.
- Public Help Me Now accessibility and security, offline support, backup encryption, or app locking.
- Remaining Phoenix Test security advisory warnings.

## Safety boundaries

- Do not use real member credentials, records, or payment information for testing.
- Use dummy testers only after security verification, and confirm email redirect URL settings are appropriate for the test host.
- Keep production GitHub Pages deployment and original Supabase project untouched.
- This branch is a web-source staging branch, **not** an installable mobile app.

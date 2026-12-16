# Phoenix Test security review — 2026-12-16

**Scope:** `aqoaugennciniiwyduxd` (Phoenix Test) only. No changes to production database `ojdzrlcsmzuhtnnfbtlm` or its live website. No payment activation.

## Verified database behavior

- All seven `public` tables have RLS enabled (database inventory).
- Owner-restricted SELECT policies observed for `recovery_records`, `member_profiles`, `becoming_memberships`, and `becoming_payment_requests`.
- A rolled-back transaction created two fictional auth users with valid required age attestations, and fictional recovery records and profiles. Under `SET LOCAL ROLE authenticated` and simulated `request.jwt.claim.sub` for each identity, each account read only its own recovery record and profile; PASS.
- In a separate rolled-back transaction, simulated account A could not UPDATE or DELETE account B's recovery record or UPDATE account B's profile; PASS.
- All four `becoming_admin_*` SECURITY DEFINER operations were attempted as a simulated nonadmin: each raised insufficient privilege; PASS. `anon` EXECUTE grants on these operations are false.
- Transactions rolled back their fictional account/record data. This SQL test does **not** prove signed-token validation, auth API end-to-end behavior, full function coverage, or production readiness.

## Current advisory warnings (still open)

1. Public `becoming_username_available(text)` is `SECURITY DEFINER`, executable by `anon` and `authenticated`. It returns a boolean about username existence; this appears necessary for pre-signup availability checks. Review whether it can be implemented safely without elevated privileges, and consider abuse/rate-limit exposure. Do not revoke blindly and break registration.
2. Seven SECURITY DEFINER functions executable by `authenticated` are flagged, including the four admin operations, `becoming_redeem_scholarship`, `becoming_start_trial`, and username availability. Inspected bodies have their own `auth.uid()` / admin restrictions; test all relevant edge cases before treating as safe. Tool lints do not automatically disappear for intentionally exposed privileged APIs.
3. Supabase Auth **Leaked Password Protection Disabled** warning remains. Check feasibility, plan and dashboard Auth settings; no auth configuration change was performed. Guide: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

## Production blocker

The project directory reports production/original `ojdzrlcsmzuhtnnfbtlm` as ACTIVE_HEALTHY; however, multiple read-only SQL calls including `SELECT 1` timed out. Production RLS/schema cannot be certified. Production has no deployed Edge Functions in the tool inventory. Do not deploy a release or copy test configuration to production.

## Next required work

- Resolve leaked-password setting where supported, then rerun the security check.
- Complete privileged-function threat review and test authenticated and anonymous abuse cases in Phoenix Test.
- Validate full device/backend sessions, export/restore, and billing with the appropriate sandbox workflows.
- Restore production read-only database access, audit actual live schema/access and safely plan changes with owner approval.

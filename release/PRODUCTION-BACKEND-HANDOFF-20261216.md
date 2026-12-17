> **CURRENT SUBMISSION STATUS — December 17, 2026:** See [`SUBMISSION-CRITICAL-PATH-20261217.md`](SUBMISSION-CRITICAL-PATH-20261217.md) for the authoritative launch blockers and current $6.99/month, $59.99/12-month nonrenewing pricing. This older document retains historical details and must not be used as the current purchase, submission, or production-deployment instructions. No release authorization is implied.

# Becoming — Production backend handoff and release blockers
Updated: 2026-12-16

## Verified read-only inventory
- Production/original Supabase project ref: `ojdzrlcsmzuhtnnfbtlm`; project reported ACTIVE_HEALTHY, us-east-2, PostgreSQL 17.11.0.011.
- Phoenix Test ref: `aqoaugennciniiwyduxd`; reported ACTIVE_HEALTHY, us-west-2, PostgreSQL 17.11.0.018.
- Production `list_edge_functions` returned no deployed functions.
- Phoenix Test `list_edge_functions` returned active `delete-account` with `verify_jwt=true`.
- A metadata-only SQL query timed out; production schemas, RLS policies, auth settings, and data cannot be asserted equivalent.
- No production schema changes, function deployments, user/data migrations or payment actions performed.

## Account deletion deployment setup (prepared, not deployed)
- Server source `supabase/functions/delete-account/index.ts` now requires `BECOMING_EXPECTED_SUPABASE_URL` to equal the platform's `SUPABASE_URL`, and rejects requests when mismatched or absent.
- For Phoenix Test, the intended value is `https://aqoaugennciniiwyduxd.supabase.co`. Its currently deployed function has NOT been updated in this task; the already-active test endpoint is unchanged.
- For eventual production (after owner approval, audit and safe migration), the expected value would be `https://ojdzrlcsmzuhtnnfbtlm.supabase.co`. Do NOT deploy or set secrets on production before approval.
- This prevents a single codebase from assuming the test database URL in a future deployment. It does NOT verify account deletion end-to-end or prove production readiness.

## Critical risks to resolve before release
1. **Existing users and website:** This production/original project may back a live tester website. Before any changes, verify the project-to-site mapping, existing users, backup/recovery, and appropriate migration/rollout plan. Never replace user records silently.
2. **Data safety:** inventory production tables, constraints, row-level security, grants, storage and policies. Review all elevated RPCs and triggers; test access with separate synthetic accounts in an isolated environment.
3. **Account deletion:** code and deletion UI exist on Phoenix Test only. Adapt, deploy and test deletion against a disposable *production-equivalent staging* account, including related membership/audit records. Verify a publicly available outside-the-app deletion request method.
4. **Client runtime:** `index.html` still uses Phoenix Test Supabase URL and public key. Its on-screen labels and trial remain test-only. `scripts/prepare-web.mjs` injects RevenueCat Test Store key and blocks commerce. Copying `capacitor.production.config.json` alone is NOT a production build.
5. **Billing:** monthly $4.99 recurring; annual $39.99 nonrenewing for 12 months; three-day no-card trial. Provider products, native purchase lifecycles, expiration, cancellation, refunds, server-side entitlement verification, webhook signatures/idempotency and disclosures must be implemented/tested. No sandbox test results should be represented as live purchases.
6. **Native distribution:** Google Play developer enrollment, secure upload credential setup, on-device Android QA, store listing assets/privacy policy; Apple Developer enrollment, device QA and review. Keep signing secrets private.
7. **Release gate:** `scripts/check-production-readiness.mjs` deliberately fails against Phoenix Test. Manual signed-release workflow checks it *before* loading signing secrets and building. It must remain fail-closed until verified production services are in place.

## Recommended order
- Complete read-only production inventory and site mapping, with an isolated staging/rollback plan.
- Decide and implement a production web bundling pathway with explicit vetted *public* runtime configuration (no secret/service-role keys).
- Prepare and test backend account/data permissions, deletion, trials and payments in staging.
- Only after end-to-end approval, make owner-approved production changes and run the public-release checks.
- Sign and distribute to closed testers before final store submission.

Status: **Preparation only. Not ready for release.** Do not modify the live website or production Supabase without explicit owner approval.

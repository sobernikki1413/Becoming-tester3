# Phoenix Test — policy-by-policy privacy and security review

Reviewed: 2026-12-16. Scope: **Phoenix Test** Supabase project `aqoaugennciniiwyduxd` only. All queries were read-only metadata/definitions. **No member records, real credentials, or production data were accessed.**

## Result

**RLS policies are narrower than merely enabling RLS:**

- `member_profiles`: signed-in member SELECT, INSERT, UPDATE, DELETE are limited to `auth.uid() = user_id`; UPDATE also has a matching `WITH CHECK` ownership constraint.
- `recovery_records`: signed-in member SELECT, INSERT, UPDATE, DELETE are limited to the same account ID; INSERT and UPDATE enforce matching `WITH CHECK`.
- `becoming_memberships` and `becoming_payment_requests`: authenticated SELECT only, scoped to `auth.uid() = user_id`. No ordinary member mutation policy observed.
- `becoming_member_prayers`: authenticated SELECT requires a non-null `auth.uid()` and `becoming_has_premium_access()`; prayer content is a shared premium library, not owner-written journal data.
- `becoming_admin_users`, `becoming_scholarship_codes`, and internal `verified_events`: RLS enabled **with zero ordinary RLS policies**. These tables are intended to be accessible only via authorized privileged operations; verify grants and privileged code. Zero policies alone is not evidence of unauthenticated leakage.
- No regular SQL views exist in the inspected `public` and `becoming_billing_internal` schemas, so no ordinary view-based RLS bypass was found there.

## Privileged RPC review

Live database function definitions inspected:

- `becoming_admin_issue_code`, `becoming_admin_issued_codes`, `becoming_admin_summary`, and `becoming_admin_void_code` all include `auth.uid()` checks plus membership in `public.becoming_admin_users`. They intentionally use `SECURITY DEFINER` and empty `search_path`.
- `becoming_start_trial` and `becoming_redeem_scholarship` require `auth.uid()` and act only on the requesting account; their SQL includes limits/validation, with code redemption using a row lock.
- `becoming_username_available` is intentionally anonymous-callable for the registration screen; it validates the username shape and checks availability via `SECURITY DEFINER`. Because this is callable publicly, verify rate limits and avoid returning additional profile information. Do **not** blindly revoke guest access and break signup.

## Current Supabase security advisor notices

- Three `rls_enabled_no_policy` notices: internal billing events, administrative users, scholarship codes (likely intentional deny-by-default). See https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
- One anonymous `SECURITY DEFINER` RPC notice: `becoming_username_available`; inspect rate-limiting and intended registration access. See https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable
- Seven authenticated `SECURITY DEFINER` RPC notices. Direct source review found explicit role/account guards, but no live cross-account abuse test was performed. See https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- **Leaked-password protection is disabled** in Phoenix Test Auth, a separate sign-up security hardening item. See https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

## Remaining security acceptance steps

1. Test owner isolation with two disposable sign-ins and negative cross-account actions, without touching established member accounts.
2. Review whether username-availability requests are rate-limited in the app/auth/API path.
3. Review session revocation and already-issued JWT behavior after account deletion; deleting an Auth user does not itself guarantee instantaneous invalidation of all bearer JWTs.
4. Review whether enabling leaked-password protection is supported in the project's current plan and Auth configuration, and use the project dashboard/approved operations once ready.
5. Re-run advisors after any deliberate changes.

**Result:** no obvious unrestricted personal-record RLS policies or public views found in this read-only inspection. This is **not** a penetration test, production security certification, or end-to-end privacy acceptance. No security configuration was changed.


## Live deny-path execution — synthetic identities (2026-12-16)

A read-only transaction in Phoenix Test was executed twice under `SET LOCAL ROLE authenticated` using two distinct, **fictional JWT subject UUIDs**. Each role-scoped query returned zero visible rows from `recovery_records`, `member_profiles`, `becoming_memberships`, and `becoming_payment_requests`. Only aggregate counts were returned; no personal data, records, or UUIDs from established users were retrieved. Each transaction was rolled back.

A separate read-only transaction set a fictional authenticated non-admin subject and called `becoming_admin_summary()` inside an exception-handling test. It raised SQLSTATE `42501` (insufficient privilege), as expected. The transaction was rolled back.

**Scope limit:** These are useful real-database negative-access checks, but synthetic subjects had no seeded positive records. They do **not** establish that genuine verified-email users can access their own rows while being blocked from each other's, nor do they exercise authenticated API tokens or device cache/deletion behavior. The two-disposable-account end-to-end acceptance test remains **open**.

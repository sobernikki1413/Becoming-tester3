# Becoming account-deletion database audit — 2026-12-13

Scope: reviewed test-branch source only. No database queried, migration applied, account deleted, or member data accessed.

## Verified in repository
- `supabase/functions/delete-account/index.ts` verifies a signed-in, confirmed-email user and reauthenticates with the user's password, then invokes `admin.auth.admin.deleteUser(user.id, false)` on one hard-coded Supabase project. The `false` argument is not proof that all backups, payment records, or other systems are erased.
- The UI in `index.html` clears some local account caches after a confirmed response; offline/other-device caches and third-party provider records have not been verified.
- `becoming_memberships.user_id`, `becoming_admin_users.user_id` and `becoming_payment_requests.user_id` use `on delete cascade` in the examined migrations.

## Database issues requiring remediation before account-deletion acceptance
1. **Scholarship redeemed-user deletion can fail:** `becoming_scholarship_codes.redeemed_by` has `ON DELETE SET NULL`, but constraint `becoming_scholarship_redeemed_consistency` requires `redeemed_by IS NOT NULL` for every redeemed code. Deleting a recipient would violate that constraint. Redesign to preserve redeemed history without identifying a deleted member, and test behavior transactionally.
2. **Test scholarship references can block deletion:** `becoming_scholarship_test_codes.issued_by` (NOT NULL) and `redeemed_by` reference auth.users with no `ON DELETE` action; default RESTRICT/NO ACTION may prevent deleting either an issuer or recipient. Review whether those rehearsal records can be purged or anonymized safely.
3. **Manual payment review references can block deletion:** `becoming_payment_requests.reviewed_by` references auth.users without `ON DELETE`. A deleted administrative reviewer may be referenced by other accounts' payment requests, preventing deletion. Any fix must preserve necessary transaction audit records without retaining unneeded identity.
4. **Recovery record behavior unconfirmed:** `public.recovery_records` schema/foreign keys are not defined in the checked migration files, so the assumed cascade cannot be verified from GitHub.
5. **Remote environment and third-party records unconfirmed:** the function targets one specific Supabase URL. Its deployment, production environment, role privileges, backups, retention, RevenueCat linkage and payment records require live non-destructive verification.

## Safe acceptance test
Use disposable test accounts in an isolated environment. Create one with check-ins and journal entries, another with a redeemed scholarship (only test inventory), and admin-review relationships. Attempt password-confirmed deletion, then verify auth user removed, personal recovery rows removed, separate accounts untouched, no FK errors, and expected retention/anonymization. Test wrong password, offline state, and rerun. Never use real members for destructive QA.

Status: **BLOCKED** pending verified database schema, deletion rules, and isolated transactional tests. Static file review alone cannot certify Google Play compliance.

## Live Phoenix Test verification — 2026-12-14
Read-only verification against Supabase project `aqoaugennciniiwyduxd` confirms:
- `delete-account` Edge Function version 1 is ACTIVE with JWT verification enabled. Its deployed source matches the reviewed password-reverification and admin delete logic; this confirms deployment, NOT a successful actual deletion.
- Migration `allow_account_deletion_preserve_anonymized_audit` is recorded in this project's migration history.
- `recovery_records.user_id` has `ON DELETE CASCADE` (confirmed against live pg_constraint).
- `becoming_scholarship_codes.redeemed_by` uses `ON DELETE SET NULL`; its updated check constraint permits redeemed rows with a null recipient while retaining redemption time.
- `becoming_payment_requests.reviewed_by` uses `ON DELETE SET NULL`; the review-state check allows a completed review to retain its timestamp without a reviewer identity.
- The optional `becoming_scholarship_test_codes` table is absent from this Phoenix Test database, so its prior source-code-only concern is not a currently deployed blocker here.

**Remaining acceptance gate:** Create two disposable, verified test users with synthetic records, exercise the UI/Edge Function deletion using one user's actual test password, then verify deletion, account isolation, and local-cache handling. Do not delete a real member or infer success from foreign-key inspection alone. Review retained payment references and external transaction records separately before publishing the privacy policy.

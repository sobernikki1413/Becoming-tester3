# Phoenix Test — Deletion final data relationship check (2026-12-16)

**Scope:** Read-only metadata, no account records selected, no accounts deleted. Project `aqoaugennciniiwyduxd` only.

## Findings
- Queried all non-system tables with `user_id`, `owner_id`, `redeemed_by`, and `reviewed_by` columns.
- All eight account-reference column occurrences in the application schemas are linked to `auth.users` through foreign keys (including two columns in `becoming_payment_requests`).
- The previously fixed `becoming_billing_internal.verified_events.user_id` is `ON DELETE SET NULL`; other direct references were audited in `qa/PHOENIX-ACCOUNT-DELETION-FK-AUDIT-20261216.md`.
- Live anonymous-request probe for `delete-account` passed, the deployed function is ACTIVE version 2, and synthetic authenticated logic tests passed in GitHub.
- **Unverified:** the complete password-confirmed deletion of a disposable verified-email account through the actual app and checking the resulting database rows. Do not mark fully tested.

## Single remaining end-to-end test
Using a new disposable *Phoenix Test* account with a confirmed email and no real recovery information, add one fictional record, request Delete Account inside Phoenix Test, confirm successful UI response, and verify with read-only SQL that the disposable auth UUID and corresponding `recovery_records` and `member_profiles` are gone. Do not run this against an established tester's account or production. A test mailbox and login controlled by the owner/tester are needed to complete this safely.

Do not print/share any passwords, session tokens, or key materials in ChatGPT or GitHub.

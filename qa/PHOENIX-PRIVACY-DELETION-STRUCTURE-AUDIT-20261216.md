# Phoenix Test — read-only privacy and deletion database verification

Date: 2026-12-16. **Only** Supabase project `aqoaugennciniiwyduxd` (Phoenix Test). This check queried database metadata, **not member records**. No schema, user, payment, or production changes were made.

## Current table security
The seven public application tables `becoming_admin_users`, `becoming_member_prayers`, `becoming_memberships`, `becoming_payment_requests`, `becoming_scholarship_codes`, `member_profiles` and `recovery_records` **all have row-level security enabled**. The internal `becoming_billing_internal.verified_events` table also has RLS enabled.

RLS enabled is not by itself proof that each policy is correctly scoped, that service-role operations are safe, or that historical backups and external vendors are covered.

## Foreign-key deletion behavior confirmed from pg_constraint
| Table/account reference | ON DELETE action | Implication |
|---|---|---|
| `member_profiles.user_id` | CASCADE | Linked row deleted with auth user |
| `recovery_records.user_id` | CASCADE | Linked recovery entries deleted with auth user |
| `becoming_memberships.user_id` | CASCADE | Linked membership row deleted |
| `becoming_admin_users.user_id` | CASCADE | Linked administrative link deleted |
| `becoming_payment_requests.user_id` | CASCADE | Linked manual payment-request row deleted |
| `becoming_payment_requests.reviewed_by` | SET NULL | Reviewer identity dissociated if reviewer deleted |
| `becoming_scholarship_codes.redeemed_by` | SET NULL | Redeemed recipient identity dissociated |
| `becoming_billing_internal.verified_events.user_id` | SET NULL | Verified billing event survives without account UUID |

## Data-retention risk to resolve before publication
The `verified_events` table still contains `provider_event_id`, `provider_payment_id`, amount, currency, timestamps, and other transaction metadata after account reference is set to null. Provider identifiers may permit reidentification outside the database. **Do not say all billing data becomes anonymous after deletion.** Define a lawful retention schedule and provider erasure processes before publishing a definitive deletion promise.

`becoming_payment_requests` includes `cashapp_transaction_ref` (legacy/manual flow); code/schema existence does not establish that this flow is currently offered. Review against the intended RevenueCat/Stripe final payment architecture.

## Explicit limits
- This is a **structural** database check. No real disposable-user deletion or post-deletion row inspection took place in this check.
- Does not verify passwords, active sessions/JWT revocation, physical-device caches, backups, third-party processors, logs, support-request workflow, or production configuration.
- No policy assertions about children, analytics, exact data lifetimes, or completed GDPR/CCPA/US state law compliance are supported by this metadata check.

## Next acceptance gate
Perform a controlled deletion test using a disposable Phoenix Test verified-email account with synthetic data, and verify per-user and cross-account outcomes. Separately verify production data flows and the retention policy before publishing public notices.

Result: **Schema relationship/RLS inventory checked; end-to-end privacy and erasure remain OPEN.**

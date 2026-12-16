# Phoenix Test account-deletion foreign-key audit — 2026-12-16

## Read-only findings before change
A query against `pg_constraint` in project `aqoaugennciniiwyduxd` found:
- `member_profiles.user_id`, `recovery_records.user_id`, `becoming_memberships.user_id`, `becoming_payment_requests.user_id`: `ON DELETE CASCADE`.
- `becoming_payment_requests.reviewed_by` and `becoming_scholarship_codes.redeemed_by`: `ON DELETE SET NULL`.
- `becoming_billing_internal.verified_events.user_id`: **`ON DELETE RESTRICT`**, `NOT NULL`, so a user with a recorded verified billing event could not be deleted.
- Billing audit table had **zero records** when checked; Phoenix Test had four existing auth users. No user data was selected.

## Phoenix Test change applied
Migration recorded with Supabase: `allow_account_deletion_anonymize_verified_billing_events`.
```sql
alter table becoming_billing_internal.verified_events alter column user_id drop not null;
alter table becoming_billing_internal.verified_events drop constraint verified_events_user_id_fkey;
alter table becoming_billing_internal.verified_events add constraint verified_events_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;
comment on column becoming_billing_internal.verified_events.user_id is
  'Account reference is anonymized on account deletion while event audit identifiers and financial records are retained where legally required.';
```
Verified after migration: `user_id_not_null=false`, foreign key `ON DELETE SET NULL`, billing event count unchanged at 0.

## Boundaries and remaining tests
- **No actual user was deleted**, and no production database change or live-site deployment occurred.
- Preserving a billing event without its auth user ID does not by itself resolve every privacy/accounting obligation. Provider IDs may remain personal data and need a retention schedule and legal/privacy review.
- A genuine disposable-account deletion must still verify that auth account and member data are removed and relevant audit rows are anonymized.
- Supabase Security Advisors include a potentially intentional anonymous-executable `SECURITY DEFINER` username-availability function, authenticated privileged functions, and disabled leaked-password checks. Independently inspect each function's authorization checks before changing privileges. See [Supabase DB linter: anonymous security-definer function](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) and [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

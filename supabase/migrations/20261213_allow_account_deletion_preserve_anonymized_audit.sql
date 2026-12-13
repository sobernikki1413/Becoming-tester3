-- Applied to Becoming Phoenix Test only on 2026-12-13 via Supabase migration
-- name: allow_account_deletion_preserve_anonymized_audit
-- Do not apply directly to the original/production backend without review and approval.
-- Existing redeemed scholarship and reviewed payment rows can retain nonidentifying
-- audit state after the referenced account is deleted. No records are erased here.
begin;

alter table public.becoming_scholarship_codes
  drop constraint becoming_scholarship_redeemed_consistency;
alter table public.becoming_scholarship_codes
  add constraint becoming_scholarship_redeemed_consistency
  check (
    (status = 'redeemed' and redeemed_at is not null)
    or (status <> 'redeemed' and redeemed_at is null and redeemed_by is null)
  );

alter table public.becoming_payment_requests
  drop constraint becoming_payment_requests_reviewed_by_fkey;
alter table public.becoming_payment_requests
  add constraint becoming_payment_requests_reviewed_by_fkey
  foreign key (reviewed_by) references auth.users(id) on delete set null;

alter table public.becoming_payment_requests
  drop constraint becoming_payment_review_state;
alter table public.becoming_payment_requests
  add constraint becoming_payment_review_state
  check (
    (status='pending' and reviewed_at is null and reviewed_by is null and cashapp_transaction_ref is null)
    or (status='rejected' and reviewed_at is not null and cashapp_transaction_ref is null)
    or (status='approved' and reviewed_at is not null and cashapp_transaction_ref is not null)
  );

commit;

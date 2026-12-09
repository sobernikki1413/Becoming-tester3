-- Phoenix Test ONLY: disable outdated Cash App payment RPC entry points.
-- Their hard-coded prices ($6.99/month and $59.99/year) do not match
-- the reviewed three-tier pricing and cannot be used for member payments.
-- This affects EXECUTE privileges only; no payment request, user, or membership
-- records are edited. Does not change production.
begin;
revoke execute on function public.becoming_request_cashapp_payment(text)
  from public,anon,authenticated;
revoke execute on function public.becoming_admin_approve_cashapp_payment(uuid,text)
  from public,anon,authenticated;
revoke execute on function public.becoming_admin_reject_cashapp_payment(uuid)
  from public,anon,authenticated;
revoke execute on function public.becoming_admin_payment_queue()
  from public,anon,authenticated;
commit;

// Phoenix Test ONLY. Read-only server check of recurring Stripe membership.
// A completed Checkout session is NOT sufficient to grant monthly Premium.
// This intentionally performs no database writes or billing operations.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const subId=/^sub_[A-Za-z0-9_]{6,200}$/;
const invoiceId=/^in_[A-Za-z0-9_]{6,200}$/;
const priceId='price_1UngymJ8wZEvAppjUx7el9ZO';
const ok=(v,msg)=>{if(!v)throw Error(msg)};
const validSeconds=n=>Number.isSafeInteger(n)&&n>0;
export function createPhoenixMonthlyStatusReader({stripe}){
 ok(typeof stripe?.subscriptions?.retrieve==='function','Trusted Stripe subscriptions reader required');
 ok(typeof stripe?.invoices?.retrieve==='function','Trusted Stripe invoices reader required');
 return async function verifyMonthly({subscriptionId,userId,now=new Date()}){
  ok(subId.test(subscriptionId)&&uuid.test(userId),'Trusted subscription and user required');
  ok(now instanceof Date&&Number.isFinite(now.valueOf()),'Valid server time required');
  const sub=await stripe.subscriptions.retrieve(subscriptionId);
  ok(sub?.id===subscriptionId&&sub.livemode===false,'Unexpected or live subscription');
  ok(sub.metadata?.becoming_account_id===userId&&sub.metadata?.becoming_plan==='monthly',
   'Subscription not owned by this account and plan');
  ok(sub.status==='active','Subscription not active and paid');
  const items=sub.items;
  ok(items?.has_more===false&&Array.isArray(items.data)&&items.data.length===1,
   'Exactly one subscription item required');
  const item=items.data[0];
  ok(item.price?.id===priceId&&item.quantity===1&&item.price?.unit_amount===699
   &&item.price?.currency==='usd'&&item.price?.recurring?.interval==='month'
   &&item.price?.recurring?.interval_count===1,'Unapproved subscription price');
  // Current Stripe billing API exposes item-level period timestamps.
  ok(validSeconds(item.current_period_start)&&validSeconds(item.current_period_end)
   &&item.current_period_start<item.current_period_end,'Missing provider period');
  const start=item.current_period_start*1000,end=item.current_period_end*1000,at=now.valueOf();
  ok(start<=at&&at<end,'Paid period is not current');
  ok(invoiceId.test(sub.latest_invoice),'Latest invoice reference required');
  const invoice=await stripe.invoices.retrieve(sub.latest_invoice);
  ok(invoice?.id===sub.latest_invoice&&invoice.livemode===false
   &&invoice.subscription===subscriptionId,'Wrong invoice or subscription');
  ok(invoice.status==='paid'&&invoice.paid===true&&invoice.currency==='usd',
   'Invoice is not paid');
  ok(invoice.billing_reason==='subscription_create'||invoice.billing_reason==='subscription_cycle'
   ||invoice.billing_reason==='subscription_update','Unexpected invoice kind');
  ok(invoice.amount_paid===699&&invoice.amount_remaining===0,'Unexpected invoice amount');
  return Object.freeze({source:'stripe_sandbox_monthly',userId,subscriptionId,
   active:true,premiumUntil:new Date(end).toISOString(),verifiedAt:now.toISOString(),
   autoRenew:!sub.cancel_at_period_end,entitlementGranted:false});
 };
}

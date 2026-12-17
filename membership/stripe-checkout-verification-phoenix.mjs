// Phoenix Test ONLY: read-only server verification of completed Stripe Checkout.
// Produces payment evidence, NOT a Premium entitlement or database mutation.
// Never trust checkout success redirects, browser-submitted IDs or metadata to grant access.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const expected=Object.freeze({
 monthly:{mode:'subscription',amount:699,price:'price_1UngymJ8wZEvAppjUx7el9ZO'},
 annual:{mode:'payment',amount:5999,price:'price_1UngyoJ8wZEvAppjWuM4KGXy'}
});
function check(ok,message){if(!ok)throw Error(message)}
export function createPhoenixCheckoutVerifier({stripe}){
 check(typeof stripe?.checkout?.sessions?.retrieve==='function','Trusted Stripe session reader required');
 check(typeof stripe?.checkout?.sessions?.listLineItems==='function','Trusted Stripe line item reader required');
 check(typeof stripe?.paymentIntents?.retrieve==='function','Trusted Stripe payment intent reader required');
 check(typeof stripe?.charges?.retrieve==='function','Trusted Stripe charge reader required');
 return async function verify({sessionId,expectedUserId}){
  check(typeof sessionId==='string'&&/^cs_test_[A-Za-z0-9_]{6,200}$/.test(sessionId),
   'Only sandbox session identifiers accepted');
  check(typeof expectedUserId==='string'&&uuid.test(expectedUserId),
   'Trusted member ID required');
  const s=await stripe.checkout.sessions.retrieve(sessionId);
  check(s?.id===sessionId&&s.livemode===false,'Invalid or live session');
  check(s.status==='complete'&&s.payment_status==='paid','Checkout not paid');
  check(s.currency==='usd','Unexpected currency');
  check(s.client_reference_id===expectedUserId&&s.metadata?.becoming_account_id===expectedUserId,
   'Checkout account mismatch');
  const plan=s.metadata?.becoming_plan;
  check(Object.hasOwn(expected,plan),'Unrecognized plan');
  const spec=expected[plan];
  check(s.mode===spec.mode,'Unexpected billing mode');
  check(s.amount_total===spec.amount,'Unexpected paid amount');
  if(plan==='annual'){
   check(s.subscription===null,'Annual pass must not create a subscription');
   check(typeof s.payment_intent==='string'&&/^pi_[A-Za-z0-9_]{6,200}$/.test(s.payment_intent),
    'Verified annual payment reference missing');
  }else{
   check(typeof s.subscription==='string'&&/^sub_[A-Za-z0-9_]{6,200}$/.test(s.subscription),
    'Monthly subscription reference missing');
  }
  const items=await stripe.checkout.sessions.listLineItems(sessionId,{limit:10});
  check(items?.has_more===false&&Array.isArray(items.data)&&items.data.length===1,
   'Exactly one complete line item required');
  const item=items.data[0];
  check(item?.price?.id===spec.price&&item.quantity===1&&item.amount_total===spec.amount,
   'Unapproved price, quantity or amount');
  // Independently re-read the annual underlying payment. A completed Checkout
  // alone cannot establish a safe, nonrefunded entitlement.
  if(plan==='annual'){
   const pi=await stripe.paymentIntents.retrieve(s.payment_intent);
   check(pi?.id===s.payment_intent&&pi.livemode===false,'Invalid or live payment intent');
   check(pi.status==='succeeded'&&pi.currency==='usd'&&pi.amount===spec.amount
    &&pi.amount_received===spec.amount,'Annual payment not fully received');
   check(pi.metadata?.becoming_account_id===expectedUserId
    &&pi.metadata?.becoming_plan==='annual','Annual payment account/plan mismatch');
   check(typeof pi.latest_charge==='string'&&/^ch_[A-Za-z0-9_]{6,200}$/.test(pi.latest_charge),
    'Annual settled charge reference missing');
   // A successful PaymentIntent can later be refunded or disputed. Reject these
   // states and require reconciliation on future refund/dispute events too.
   const charge=await stripe.charges.retrieve(pi.latest_charge);
   check(charge?.id===pi.latest_charge&&charge.livemode===false
    &&charge.payment_intent===pi.id,'Invalid or cross-payment Stripe charge');
   check(charge.paid===true&&charge.status==='succeeded'
    &&charge.currency==='usd'&&charge.amount===spec.amount,
    'Unpaid or mismatched annual charge');
   check(charge.refunded===false&&charge.amount_refunded===0&&charge.disputed===false,
    'Annual charge refunded or disputed');
  }
  return Object.freeze({
   source:'stripe_sandbox_checkout',sessionId,userId:expectedUserId,plan,
   // Monthly requires independent paid-through subscription verification.
   // Annual still requires verified refund status, idempotent storage and
   // an enforced 12-month expiration before any entitlement can be granted.
   subscriptionId:plan==='monthly'?s.subscription:null,
   // Retain a stable provider reference for downstream idempotency checks.
   paymentIntentId:plan==='annual'?s.payment_intent:null,
   amountCents:spec.amount,verifiedPayment:true,entitlementGranted:false
  });
 };
}

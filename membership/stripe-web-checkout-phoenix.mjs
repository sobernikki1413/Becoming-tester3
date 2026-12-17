// Becoming WEB checkout preparation — Phoenix Test only, NOT deployed.
// Calls a trusted Stripe server SDK; neither its key nor Price IDs go in browser
// configuration. Never call with an app-supplied account ID: verify Supabase JWT
// on the server and pass the authenticated UUID from there.
// Do NOT trust success_url to activate Premium; server-verified Stripe events only.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const stripePrice=/^price_[A-Za-z0-9]{10,}$/;
const acceptedPlans=Object.freeze({
 monthly:{amountCents:699,mode:'subscription',kind:'monthly',autoRenew:true},
 annual:{amountCents:5999,mode:'payment',kind:'annual',autoRenew:false}
});
function assert(ok,message){if(!ok)throw Error(message)}
function checkUrl(s,allowedOrigin){
 assert(typeof s==='string'&&s.length<1500,'Invalid redirect');
 const parsed=new URL(s);
 assert(parsed.protocol==='https:'&&parsed.origin===allowedOrigin,'Redirect origin is not approved');
 return s;
}
export function createPhoenixWebCheckout({stripe,prices,allowedOrigin}){
 assert(stripe?.checkout?.sessions&&typeof stripe.checkout.sessions.create==='function','Trusted Stripe Checkout server SDK required');
 assert(typeof allowedOrigin==='string'&&/^https:\/\/[^/]+$/.test(allowedOrigin),'Valid HTTPS website origin required');
 assert(prices&&stripePrice.test(prices.monthly)&&stripePrice.test(prices.annual)&&prices.monthly!==prices.annual,
  'Two distinct Stripe test Price IDs required');
 return async function startCheckout({authenticatedUserId,plan,successUrl,cancelUrl}){
  assert(uuid.test(authenticatedUserId),'Server-authenticated account required');
  assert(Object.hasOwn(acceptedPlans,plan),'Unknown purchase plan');
  const selected=acceptedPlans[plan];
  checkUrl(successUrl,allowedOrigin);checkUrl(cancelUrl,allowedOrigin);
  // Annual uses Stripe payment mode, NEVER a recurring price or subscription.
  const session=await stripe.checkout.sessions.create({
   mode:selected.mode,
   line_items:[{price:prices[plan],quantity:1}],
   client_reference_id:authenticatedUserId,
   metadata:{becoming_account_id:authenticatedUserId,becoming_plan:selected.kind},
   ...(selected.mode==='subscription'?{subscription_data:{metadata:{becoming_account_id:authenticatedUserId,becoming_plan:'monthly'}}}:{
    payment_intent_data:{metadata:{becoming_account_id:authenticatedUserId,becoming_plan:'annual'}}}),
   success_url:successUrl,cancel_url:cancelUrl,
   // Automatic tax is intentionally NOT enabled until registration/tax setup is approved.
   // Do not infer tax collection obligations from the buyer's location.
  },{idempotencyKey:'becoming-phoenix-checkout-'+authenticatedUserId+'-'+plan+'-'+crypto.randomUUID()});
  assert(session&&session.mode===selected.mode&&session.livemode===false&&typeof session.url==='string'&&session.url.startsWith('https://checkout.stripe.com/'),
   'Invalid or live Stripe checkout session');
  return Object.freeze({url:session.url,sessionId:session.id});
 };
}

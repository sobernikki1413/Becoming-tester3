// Isolated Phoenix Test server-only checkout assembly. NOT a deployed route.
// A disabled catalog MUST fail closed even if someone wires the HTTP endpoint.
// Never copy the service-role key, Stripe secret, or user-specific records to a client.
import {createPhoenixWebCheckout} from './stripe-web-checkout-phoenix.mjs';
import {createPhoenixCheckoutHttpHandler} from './stripe-web-checkout-http-phoenix.mjs';

// Verified IDs belong ONLY to the dedicated Becoming Stripe sandbox.
// A valid-looking price_ ID alone cannot distinguish a different or live account.
const approved={
 monthly:{amountCents:699,purchaseKind:'subscription',autoRenew:true,billingInterval:'month',
  stripePriceId:'price_1UngymJ8wZEvAppjUx7el9ZO'},
 annual:{amountCents:5999,purchaseKind:'one_time',autoRenew:false,accessMonths:12,
  stripePriceId:'price_1UngyoJ8wZEvAppjWuM4KGXy'}
};
function assert(ok,msg){if(!ok)throw Error(msg)}
export function createPhoenixCheckoutService({catalog,stripe,authenticateBearer,webOrigin}){
 assert(catalog&&catalog.environment==='phoenix-test'&&catalog.currency==='USD',
  'Phoenix sandbox catalog required');
 // Activation requires separate explicit authorization after tax, webhook and
 // entitlement checks. This shipped catalog intentionally remains disabled.
 assert(catalog.enabled===true&&catalog.checkoutEnabled===true,
  'Phoenix checkout disabled pending launch authorization');
 assert(catalog.webhooksEnabled===true,
  'Verified payment webhooks must be enabled before checkout');
 assert(Array.isArray(catalog.products)&&catalog.products.length===2,
  'Exactly two approved plans required');
 const prices={};
 for(const plan of catalog.products){
  const spec=approved[plan?.period];
  assert(spec&&!Object.hasOwn(prices,plan.period),'Unknown or duplicate plan');
  for(const [k,v] of Object.entries(spec)){
   assert(plan[k]===v,'Mismatch in approved plan '+plan.period+': '+k);
  }
  assert(typeof plan.stripePriceId==='string'&&/^price_[A-Za-z0-9]{10,}$/.test(plan.stripePriceId),
   'Verified Stripe sandbox Price ID required');
  prices[plan.period]=plan.stripePriceId;
 }
 assert(prices.monthly!==prices.annual,'Distinct price IDs required');
 // Only trusted server dependencies are injected. The HTTP handler validates
 // bearer identity, CORS, accepted plan and request size before creating Checkout.
 const createCheckout=createPhoenixWebCheckout({stripe,prices,allowedOrigin:webOrigin});
 return createPhoenixCheckoutHttpHandler({authenticateBearer,createCheckout,webOrigin});
}

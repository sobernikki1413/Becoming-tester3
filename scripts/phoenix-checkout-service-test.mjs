import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPhoenixCheckoutService} from '../membership/phoenix-checkout-service.mjs';
const catalog=JSON.parse(readFileSync(new URL('../membership/stripe-revenuecat-phoenix.config.json',import.meta.url),'utf8'));
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const origin='https://becoming.example.test';
const sessions=[];
const stripe={checkout:{sessions:{create:async body=>{
 sessions.push(body);
 return {livemode:false,mode:body.mode,id:'cs_test_gated',url:'https://checkout.stripe.com/c/pay/cs_test_gated'};
}}}};
const authenticateBearer=async token=>token==='valid.signed.mock.token'?{id:user}:null;
const dependencies={stripe,authenticateBearer,webOrigin:origin};
// Real checked-in catalog MUST remain disabled. No Stripe calls may happen.
assert.equal(catalog.enabled,false);assert.equal(catalog.checkoutEnabled,false);
assert.equal(catalog.webhooksEnabled,false);
assert.throws(()=>createPhoenixCheckoutService({catalog,...dependencies}),/disabled/);
assert.equal(sessions.length,0);
// All enabled-path checks below use an in-memory fictional catalog and mocked Stripe.
const ready=structuredClone(catalog);
ready.enabled=true;ready.checkoutEnabled=true;ready.webhooksEnabled=true;
const handle=createPhoenixCheckoutService({catalog:ready,...dependencies});
const req=plan=>new Request('https://api.test.invalid/checkout',{
 method:'POST',headers:{Origin:origin,Authorization:'Bearer valid.signed.mock.token',
 'Content-Type':'application/json'},body:JSON.stringify({plan})
});
let result=await handle(req('monthly'));assert.equal(result.status,200);
assert.equal(sessions[0].line_items[0].price,catalog.products[0].stripePriceId);
assert.equal(sessions[0].mode,'subscription');
result=await handle(req('annual'));assert.equal(result.status,200);
assert.equal(sessions[1].line_items[0].price,catalog.products[1].stripePriceId);
assert.equal(sessions[1].mode,'payment');
assert.equal(sessions[1].subscription_data,undefined);
assert.equal(sessions[1].automatic_tax,undefined);
let count=sessions.length;
for(const key of ['enabled','checkoutEnabled','webhooksEnabled']){
 const bad=structuredClone(ready);bad[key]=false;
 assert.throws(()=>createPhoenixCheckoutService({catalog:bad,...dependencies}));
}
for(const change of [
 x=>x.products[0].amountCents=1,
 x=>x.products[1].autoRenew=true,
 x=>x.products[1].accessMonths=999,
 x=>x.products[1].purchaseKind='subscription',
 x=>x.products[0].stripePriceId=x.products[1].stripePriceId,
 x=>x.products[0].stripePriceId='price_1UlsZDJ8wZEvAppjm3iYD58E', // retired sandbox plan
 x=>x.products[1].stripePriceId='price_1Ulsd0J8wZEvAppjwv5meBPa', // retired sandbox plan
 x=>x.products[1].stripePriceId='price_UnknownAccount123456789',
 x=>x.products.push(structuredClone(x.products[0])),
 x=>x.environment='production'
]){
 const bad=structuredClone(ready);change(bad);
 assert.throws(()=>createPhoenixCheckoutService({catalog:bad,...dependencies}));
}
assert.equal(sessions.length,count);
console.log('PASS: real Phoenix catalog keeps checkout disabled; synthetic server wiring honors exact prices, monthly/annual behavior, tax block and fail-closed guards. No charges.');

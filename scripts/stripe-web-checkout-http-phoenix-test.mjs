import assert from 'node:assert/strict';
import {createPhoenixCheckoutHttpHandler} from '../membership/stripe-web-checkout-http-phoenix.mjs';
const origin='https://becoming.example.test';
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let auths=0,checkouts=[];
const handler=createPhoenixCheckoutHttpHandler({
 webOrigin:origin,
 authenticateBearer:async token=>{auths++;if(token==='valid.signed.mock.token')return{id:user};throw Error('Bad token')},
 createCheckout:async arg=>{checkouts.push(arg);return{url:'https://checkout.stripe.com/c/pay/cs_test_only'}}
});
function call({token='valid.signed.mock.token',originHeader=origin,method='POST',body={plan:'monthly'}}={}){
 return handler(new Request('https://api.test.invalid/checkout',{method,
  headers:{Origin:originHeader,Authorization:'Bearer '+token,'Content-Type':'application/json'},
  ...(method==='POST'?{body:JSON.stringify(body)}:{})}));
}
let res=await call();assert.equal(res.status,200);
assert.deepEqual(await res.json(),{checkoutUrl:'https://checkout.stripe.com/c/pay/cs_test_only'});
assert.equal(checkouts[0].authenticatedUserId,user);
assert.equal(checkouts[0].plan,'monthly');
assert.match(checkouts[0].successUrl,/CHECKOUT_SESSION_ID/);
assert.equal((await call({body:{plan:'annual'}})).status,200);
assert.equal(checkouts[1].plan,'annual');
const before=checkouts.length,authBefore=auths;
assert.equal((await call({originHeader:'https://evil.example'})).status,403);
assert.equal(auths,authBefore,'Bad origin cannot trigger authentication');
assert.equal((await call({token:'bad.signed.mock.token'})).status,401);
assert.equal((await call({body:{plan:'monthly',price:'1'}})).status,400);
assert.equal((await call({body:{plan:'annual',userId:'attacker'}})).status,400);
assert.equal((await call({body:{plan:'supporter'}})).status,400);
assert.equal((await call({body:{plan:699}})).status,400);
assert.equal((await call({method:'GET'})).status,405);
const preflight=(headers)=>handler(new Request('https://api.test.invalid/checkout',{
 method:'OPTIONS',headers:{
  Origin:origin,'Access-Control-Request-Method':'POST',
  'Access-Control-Request-Headers':'authorization, content-type',...headers
 }}));
res=await preflight();
assert.equal(res.status,204);
assert.equal(res.headers.get('access-control-allow-origin'),origin);
assert.equal(res.headers.get('access-control-allow-methods'),'POST');
assert.match(res.headers.get('access-control-allow-headers'),/Authorization/);
assert.equal((await preflight({'Access-Control-Request-Method':'DELETE'})).status,403);
assert.equal((await preflight({'Access-Control-Request-Headers':'authorization, x-secret'})).status,403);
assert.equal((await preflight({Origin:'https://evil.example'})).status,403);
assert.equal((await handler(new Request('https://api.test.invalid/checkout',{
 method:'POST',headers:{Origin:origin,Authorization:'Bearer valid.signed.mock.token',
  'Content-Type':'text/plain'},body:JSON.stringify({plan:'monthly'})
}))).status,415);
assert.equal(checkouts.length,before,'Rejected requests must never create checkout');
const failed=createPhoenixCheckoutHttpHandler({webOrigin:origin,authenticateBearer:async()=>({id:user}),createCheckout:async()=>{throw Error('Stripe unavailable')}});
const req=new Request('https://api.test.invalid/checkout',{method:'POST',headers:{Origin:origin,Authorization:'Bearer valid.signed.mock.token','Content-Type':'application/json'},body:JSON.stringify({plan:'monthly'})});
res=await failed(req);assert.equal(res.status,503);
assert.equal((await res.json()).error,'Checkout unavailable');
console.log('PASS: website checkout endpoint verifies identity and origin, uses server plans, rejects tampering, handles trusted browser preflight and Stripe failures. No real payments.');

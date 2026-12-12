// Isolated simulated billing lifecycle acceptance tests. NO Stripe or RevenueCat calls.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('../membership/stripe-revenuecat-phoenix.config.json',import.meta.url),'utf8'));
assert.equal(config.checkoutEnabled,false);
assert.equal(config.webhooksEnabled,false);
const monthly=config.products.find(x=>x.tier==='standard'&&x.period==='monthly');
const annual=config.products.find(x=>x.tier==='standard'&&x.period==='annual');
assert.equal(monthly.amountCents,499);assert.equal(monthly.autoRenew,true);
assert.equal(annual.amountCents,3999);assert.equal(annual.autoRenew,false);
assert.equal(annual.purchaseKind,'one_time');
const when=s=>Date.parse(s);
const monthlyStart=when('2030-01-15T12:00:00Z');
const monthlyRenew=when('2030-02-15T12:00:00Z');
const monthlyExpired=when('2030-03-15T12:00:00Z');
const annualStart=when('2030-01-15T12:00:00Z');
const annualEnd=when('2031-01-15T12:00:00Z');
function fakeAccount(plan){
 return {plan,paidUntil:0,charged:[],processed:new Set(),canceled:false};
}
function fakeVerifiedPayment(account,{eventId,chargeId,at,endsAt,amountCents}){
 if(account.processed.has(eventId))return false;
 assert.equal(amountCents,account.plan.amountCents,'Reject invalid amount');
 assert.ok(endsAt>at,'Paid-through date must be later than payment');
 assert.ok(!account.charged.some(x=>x.chargeId===chargeId),'Cannot charge again with same transaction');
 if(account.plan.period==='annual')assert.equal(account.plan.autoRenew,false,'Annual pass cannot auto renew');
 account.processed.add(eventId);
 account.charged.push({eventId,chargeId,at,endsAt,amountCents});
 account.paidUntil=endsAt;
 return true;
}
function eligible(a,t){return t<a.paidUntil}
const m=fakeAccount(monthly);
assert.equal(fakeVerifiedPayment(m,{eventId:'m-start',chargeId:'ch-m1',at:monthlyStart,endsAt:monthlyRenew,amountCents:499}),true);
assert.equal(fakeVerifiedPayment(m,{eventId:'m-start',chargeId:'ch-m1',at:monthlyStart,endsAt:monthlyRenew,amountCents:499}),false);
assert.equal(m.charged.length,1);
assert.equal(eligible(m,monthlyRenew-1),true);
assert.equal(fakeVerifiedPayment(m,{eventId:'m-renew',chargeId:'ch-m2',at:monthlyRenew,endsAt:monthlyExpired,amountCents:499}),true);
assert.equal(m.charged.length,2);
m.canceled=true;
assert.equal(eligible(m,monthlyExpired-1),true,'Cancellation preserves paid-through access');
assert.equal(eligible(m,monthlyExpired),false,'Membership expires without another verified payment');
assert.equal(m.charged.length,2,'Cancellation does not create another payment');
const a=fakeAccount(annual);
assert.equal(fakeVerifiedPayment(a,{eventId:'a-start',chargeId:'ch-a1',at:annualStart,endsAt:annualEnd,amountCents:3999}),true);
assert.equal(fakeVerifiedPayment(a,{eventId:'a-start',chargeId:'ch-a1',at:annualStart,endsAt:annualEnd,amountCents:3999}),false);
assert.equal(a.charged.length,1,'Exactly one annual charge');
assert.equal(eligible(a,annualEnd-1),true);
assert.equal(eligible(a,annualEnd),false,'Annual Premium expires after exactly 12 months');
assert.equal(a.charged.length,1,'Expiry does NOT trigger a second charge');
assert.equal(a.plan.autoRenew,false);
const nextEnd=when('2032-01-15T12:00:00Z');
assert.equal(fakeVerifiedPayment(a,{eventId:'a-repurchase',chargeId:'ch-a2',at:annualEnd,endsAt:nextEnd,amountCents:3999}),true);
assert.equal(a.charged.length,2,'Only a deliberate new purchase can charge again');
assert.equal(eligible(a,annualEnd),true,'New verified purchase restores Premium');
console.log('PASS: SIMULATED monthly renewal/cancellation and annual prepaid expiry/no repeat charge/optional repurchase. Not a real Stripe or RevenueCat end-to-end test.');

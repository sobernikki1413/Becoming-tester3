import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const cfg=JSON.parse(readFileSync(new URL('../membership/stripe-revenuecat-phoenix.config.json',import.meta.url),'utf8'));
const expected={accessibility:{monthly:299,annual:1999},standard:{monthly:399,annual:2999},supporter:{monthly:699,annual:4999}};
assert.equal(cfg.environment,'phoenix-test');
assert.equal(cfg.enabled,false);
assert.equal(cfg.checkoutEnabled,false);
assert.equal(cfg.webhooksEnabled,false);
assert.equal(cfg.products.length,6);
assert.equal(cfg.entitlement,'becoming_premium');
const seen=new Set();
for(const item of cfg.products){
 const key=item.tier+':'+item.period;
 assert.equal(seen.has(key),false,'Duplicate catalog entry '+key); seen.add(key);
 assert.equal(item.amountCents,expected[item.tier]?.[item.period],'Wrong amount '+key);
 assert.equal(item.stripePriceId,null,'No real Stripe prices may be wired in this QA catalog');
 assert.equal(item.revenueCatProductId,null,'No RevenueCat products may be wired in this QA catalog');
 if(item.period==='monthly'){
  assert.equal(item.purchaseKind,'subscription');
  assert.equal(item.autoRenew,true);
  assert.equal(item.billingInterval,'month');
  assert.equal(item.accessMonths,null);
  assert.equal(item.entitlementMode,'revenuecat_subscription');
 }else{
  assert.equal(item.purchaseKind,'one_time','Annual pass MUST be a one-time payment');
  assert.equal(item.autoRenew,false,'Annual pass MUST NEVER automatically renew');
  assert.equal(item.billingInterval,null,'Annual pass MUST NOT have recurring interval');
  assert.equal(item.accessMonths,12,'Annual pass MUST have exactly 12 months of access');
  assert.equal(item.entitlementMode,'backend_expiring_prepay','Annual pass MUST NOT grant permanent RC entitlement');
 }
}
assert.equal(seen.size,6);
console.log('PASS: three monthly recurring memberships, three one-time 12-month passes, exact prices, and checkout disabled.');

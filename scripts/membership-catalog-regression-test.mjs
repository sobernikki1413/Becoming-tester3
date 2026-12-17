import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync(new URL('../membership/stripe-revenuecat-phoenix.config.json',import.meta.url),'utf8'));
assert.equal(cfg.environment,'phoenix-test');
assert.equal(cfg.enabled,false);assert.equal(cfg.checkoutEnabled,false);assert.equal(cfg.webhooksEnabled,false);
assert.equal(cfg.products.length,2);assert.equal(cfg.entitlement,'becoming_premium');
const expected={monthly:699,annual:5999};const seen=new Set();
for(const item of cfg.products){
 const key=item.period;assert.equal(item.tier,'standard','No separate pricing tiers');
 assert.equal(seen.has(key),false,'Duplicate '+key);seen.add(key);
 assert.equal(item.amountCents,expected[key],'Wrong price '+key);
 const verifiedIds={monthly:'price_1UngymJ8wZEvAppjUx7el9ZO',annual:'price_1UngyoJ8wZEvAppjWuM4KGXy'};
 assert.equal(item.stripePriceId,verifiedIds[key],'Must use approved sandbox Price ID');
 assert.equal(item.revenueCatProductId,null,'RevenueCat product not yet confirmed');
 if(key==='monthly'){
  assert.equal(item.purchaseKind,'subscription');assert.equal(item.autoRenew,true);
  assert.equal(item.billingInterval,'month');assert.equal(item.accessMonths,null);
  assert.equal(item.entitlementMode,'revenuecat_subscription');
 }else{
  assert.equal(item.purchaseKind,'one_time');assert.equal(item.autoRenew,false);
  assert.equal(item.billingInterval,null);assert.equal(item.accessMonths,12);
  assert.equal(item.entitlementMode,'backend_expiring_prepay');
 }
}
assert.deepEqual([...seen].sort(),['annual','monthly']);
assert.equal(cfg.revenueCatTestStore?.publicSdkKey.startsWith('test_'),true,'Only RevenueCat Test Store key is allowed');
assert.equal(cfg.revenueCatTestStore?.offeringId,'default');
assert.equal(cfg.revenueCatTestStore?.monthlyPackageId,'$rc_monthly');
assert.equal(cfg.revenueCatTestStore?.monthlyProductId,'becoming_monthly');
assert.equal(cfg.revenueCatTestStore?.annualProductId,'becoming_annual');
assert.equal(cfg.revenueCatTestStore?.monthlyEntitlementAttached,true);
assert.equal(cfg.revenueCatTestStore?.annualEntitlementAttached,false,'Annual one-time purchase must not grant permanent RevenueCat entitlement');
assert.equal(cfg.revenueCatTestStore?.sdkIntegrationEnabled,false,'Never imply RevenueCat SDK is wired before implementation');
assert.equal(cfg.revenueCatTestStore?.purchasesEnabled,false,'Test checkout must remain disabled until implementation and QA');
assert.equal(cfg.sponsorship.checkoutEnabled,false);
console.log('PASS: two verified sandbox prices: $6.99 monthly and $59.99 annual one-time, no checkout or sponsorship purchases.');

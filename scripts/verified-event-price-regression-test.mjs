import assert from 'node:assert/strict';
import fs from 'node:fs';
const sql=fs.readFileSync('membership/phoenix-single-premium-verified-event-pricing.sql','utf8');
const config=JSON.parse(fs.readFileSync('membership/stripe-revenuecat-phoenix.config.json','utf8'));
const plans=config.products;
assert.equal(plans.length,2,'Exactly two methods of one Premium membership required');
assert.deepEqual(plans.map(p=>[p.tier,p.period,p.amountCents,p.autoRenew]),
 [['standard','monthly',699,true],['standard','annual',5999,false]]);
assert.match(sql,/tier\s*=\s*'standard'/i,'Ledger must enforce one Premium tier');
assert.match(sql,/period\s*=\s*'monthly'\s+and\s+amount_cents\s*=\s*699/i);
assert.match(sql,/period\s*=\s*'annual'\s+and\s+amount_cents\s*=\s*5999/i);
assert.doesNotMatch(sql,/tier\s*=\s*'(?:accessibility|supporter)'/i,'Legacy tiers must be retired');
assert.equal(config.enabled,false);
assert.equal(config.checkoutEnabled,false);
console.log('PASS: Phoenix verified-event price CHECK matches disabled single-Premium $6.99/$59.99 catalog. Live DB migration verified separately.');

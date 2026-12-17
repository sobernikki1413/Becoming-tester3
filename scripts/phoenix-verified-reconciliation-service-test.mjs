import assert from 'node:assert/strict';
import {createPhoenixVerifiedReconciler} from '../membership/phoenix-verified-reconciliation-service.mjs';
const userId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const now=new Date('2026-12-17T12:00:00.000Z');
const monthly={userId,source:'revenuecat_monthly',active:true,
 premiumUntil:'2027-01-17T12:00:00.000Z',verifiedAt:now.toISOString()};
const annual=[{id:'annual-purchase',userId,transactionId:'purchase-one',kind:'annual',
 type:'purchase',purchasedAt:'2026-12-01T12:00:00.000Z',amountCents:5999}];
let writes=[],monthlyCalls=0,annualCalls=0;
const params={
 readMonthlyStatus:async id=>{assert.equal(id,userId);monthlyCalls++;return monthly;},
 getVerifiedAnnualEvents:async id=>{assert.equal(id,userId);annualCalls++;return annual;},
 writeVerifiedSnapshot:async item=>{writes.push(item);return true;}
};
const reconcile=createPhoenixVerifiedReconciler(params);
const result=await reconcile({userId,now});
assert.equal(result.verified,true);assert.equal(result.stored,true);
assert.equal(result.premium.premiumActive,true);
assert.deepEqual(writes,[{
 userId,monthlyUntil:'2027-01-17T12:00:00.000Z',
 annualUntil:'2027-12-01T12:00:00.000Z',verifiedAt:now.toISOString()
}]);
assert.equal(monthlyCalls,1);assert.equal(annualCalls,1);
const inspection=createPhoenixVerifiedReconciler({...params,writeVerifiedSnapshot:null});
assert.equal((await inspection({userId,now})).stored,false);
assert.equal(writes.length,1,'Read-only verification must not write');
const failure=overrides=>createPhoenixVerifiedReconciler({...params,...overrides});
await assert.rejects(()=>failure({readMonthlyStatus:async()=>{throw Error('provider offline')}})({userId,now}),/offline/);
await assert.rejects(()=>failure({getVerifiedAnnualEvents:async()=>{throw Error('ledger unavailable')}})({userId,now}),/unavailable/);
await assert.rejects(()=>failure({getVerifiedAnnualEvents:async()=>[{...annual[0],userId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}]})({userId,now}),/Cross-account/);
await assert.rejects(()=>failure({readMonthlyStatus:async()=>({...monthly,verifiedAt:'2026-12-01T00:00:00.000Z'})})({userId,now}),/too old/);
await assert.rejects(()=>failure({writeVerifiedSnapshot:async()=>undefined})({userId,now}),/not confirmed/);
assert.equal((await failure({writeVerifiedSnapshot:async()=>false})({userId,now})).stored,false);
await assert.rejects(()=>reconcile({userId:'not-a-uuid',now}),/Valid authenticated/);
assert.equal(writes.length,1,'Failed or read-only verifications cannot write');
console.log('PASS: isolated shared provider refresh reconciles monthly and annual state, rejects stale/cross-account records, and safely writes confirmed snapshots only.');

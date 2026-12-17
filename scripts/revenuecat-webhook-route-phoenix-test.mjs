import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {inspectSignedRevenueCatRequest} from '../membership/revenuecat-webhook-route-phoenix.mjs';
const encoder=new TextEncoder();
const key='phoenix-test-long-hmac-secret-for-fixtures';
const authorization='Bearer phoenix-test-only-authorization-for-fixtures';
const userId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const now=new Date('2026-12-16T12:00:00.000Z');
const monthly={userId,source:'revenuecat_monthly',active:false,premiumUntil:null,verifiedAt:now.toISOString()};
const data={event:{id:'fixture-1',type:'CANCELLATION',app_user_id:userId,environment:'SANDBOX',product_id:'becoming_monthly'}};
async function signedRequest({changeBody=false,changeAuth=false,stamp=Math.floor(now.valueOf()/1000),method='POST'}={}){
 const body=encoder.encode(JSON.stringify(data));
 const secret=await webcrypto.subtle.importKey('raw',encoder.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=encoder.encode(stamp+'.'+new TextDecoder().decode(body));
 const hmac=new Uint8Array(await webcrypto.subtle.sign('HMAC',secret,bytes));
 const signature='t='+stamp+',v1='+Array.from(hmac,x=>x.toString(16).padStart(2,'0')).join('');
 return new Request('https://phoenix.invalid/webhook',{method,headers:{
  authorization:changeAuth?'Bearer invalid':authorization,
  'x-revenuecat-webhook-signature':signature,
  'content-type':'application/json'
 },...(method==='POST'?{body:changeBody?JSON.stringify({...data,event:{...data.event,type:'RENEWAL'}}):body}:{})});
}
let calls=0;
const deps={expectedAuthorization:authorization,signingSecret:key,now,cryptoApi:webcrypto,
 readMonthlyStatus:async id=>{assert.equal(id,userId);calls++;return monthly},
 getVerifiedAnnualEvents:async id=>{assert.equal(id,userId);return []}};
// A missing/forged Content-Length must not bypass the real payload-size guard.
const oversized=new Request('https://phoenix.invalid/webhook',{method:'POST',headers:{
 authorization,'x-revenuecat-webhook-signature':'invalid','content-type':'application/json'
},body:'x'.repeat(131073)});
let largeResponse=await inspectSignedRevenueCatRequest({request:oversized,...deps});
assert.equal(largeResponse.status,413);
assert.equal(calls,0,'Oversized payload must never touch provider/member records');
let response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps});
assert.equal(response.status,202);assert.equal(calls,1,'Signed event triggers server read');
response=await inspectSignedRevenueCatRequest({request:await signedRequest({changeAuth:true}),...deps});
assert.equal(response.status,401);assert.equal(calls,1,'Bad auth must never access member records');
response=await inspectSignedRevenueCatRequest({request:await signedRequest({changeBody:true}),...deps});
assert.equal(response.status,401);assert.equal(calls,1,'Tampered event must not access member records');
response=await inspectSignedRevenueCatRequest({request:await signedRequest({stamp:Math.floor(now.valueOf()/1000)-301}),...deps});
assert.equal(response.status,401);assert.equal(calls,1,'Expired signed event must not access member records');
response=await inspectSignedRevenueCatRequest({request:await signedRequest({method:'GET'}),...deps});
assert.equal(response.status,405);
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,readMonthlyStatus:async()=>{throw Error('Provider unavailable')}});
assert.equal(response.status,503,'Provider failure must be retriable, not acknowledged');
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,getVerifiedAnnualEvents:async()=>[{id:'bad',userId:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',kind:'annual'}]});
assert.equal(response.status,503,'Cross-account ledger data must not be accepted');
let writes=[];
const writer=async snapshot=>{writes.push(snapshot);return true};
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,writeVerifiedSnapshot:writer});
assert.equal(response.status,202);
assert.deepEqual(writes,[{userId,monthlyUntil:null,annualUntil:null,verifiedAt:now.toISOString()}]);
response=await inspectSignedRevenueCatRequest({request:await signedRequest({changeAuth:true}),...deps,writeVerifiedSnapshot:writer});
assert.equal(response.status,401);assert.equal(writes.length,1,'Unauthenticated webhook cannot write snapshot');
const validAnnual=[{id:'annual-1',userId,transactionId:'annual-tx',kind:'annual',type:'purchase',purchasedAt:'2026-12-01T12:00:00.000Z',amountCents:5999}];
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,
 getVerifiedAnnualEvents:async()=>validAnnual,
 readMonthlyStatus:async()=>({...monthly,active:true,premiumUntil:'2027-01-01T12:00:00.000Z'}),
 writeVerifiedSnapshot:writer});
assert.equal(response.status,202);
assert.deepEqual(writes[1],{userId,monthlyUntil:'2027-01-01T12:00:00.000Z',annualUntil:'2027-12-01T12:00:00.000Z',verifiedAt:now.toISOString()});
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,
 getVerifiedAnnualEvents:async()=>[...validAnnual,{id:'refund-1',userId,transactionId:'annual-tx',kind:'annual',type:'refund',purchasedAt:'2026-12-02T12:00:00.000Z'}],
 writeVerifiedSnapshot:writer});
assert.equal(response.status,202);
assert.equal(writes[2].annualUntil,null,'Refund removes annual snapshot access');
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,writeVerifiedSnapshot:async()=>{throw Error('Database unreachable')}});
assert.equal(response.status,503,'Database failure must be retriable');
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,writeVerifiedSnapshot:async()=>undefined});
assert.equal(response.status,503,'Unconfirmed write must not acknowledge webhook');
response=await inspectSignedRevenueCatRequest({request:await signedRequest(),...deps,writeVerifiedSnapshot:async()=>false});
assert.equal(response.status,202,'Stale snapshot safely rejected without granting membership');
console.log('PASS: signed RevenueCat webhook HTTP boundary, provider revalidation, unauthorized rejection and retriable failures; no DB mutation or billing.');

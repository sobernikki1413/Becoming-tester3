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
console.log('PASS: signed RevenueCat webhook HTTP boundary, provider revalidation, unauthorized rejection and retriable failures; no DB mutation or billing.');

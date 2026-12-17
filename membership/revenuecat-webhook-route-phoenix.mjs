// Phoenix Test only. HTTP-boundary adapter: accepts signed RevenueCat sandbox
// events, re-reads current subscription state, and NEVER writes entitlements.
// This is not deployed and may not be used as the production payment endpoint.
import {verifyRevenueCatWebhook} from './revenuecat-webhook-phoenix.mjs';
import {reconcileVerifiedPremium} from './reconcile-verified-premium-phoenix.mjs';
import {summarizeVerifiedLedger} from './entitlement-lifecycle-phoenix.mjs';

export async function inspectSignedRevenueCatRequest({
 request, expectedAuthorization, signingSecret, readMonthlyStatus,
 getVerifiedAnnualEvents, writeVerifiedSnapshot=null, now=new Date(), cryptoApi=crypto
}){
 if(!(request instanceof Request))throw Error('HTTP Request required');
 if(request.method!=='POST')return new Response('Method not allowed',{status:405,headers:{Allow:'POST'}});
 if(typeof readMonthlyStatus!=='function'||typeof getVerifiedAnnualEvents!=='function')
  throw Error('Server-side verification dependencies missing');
 if(!(now instanceof Date)||!Number.isFinite(now.valueOf()))throw Error('Invalid server clock');
 const length=Number(request.headers.get('content-length')||0);
 if(!Number.isFinite(length)||length<0||length>131072)return new Response('Payload too large',{status:413});
 let body;try{body=new Uint8Array(await request.arrayBuffer())}catch{return new Response('Cannot read request',{status:400})}
 // Content-Length is optional and can be falsified; enforce the actual read size.
 if(body.byteLength>131072)return new Response('Payload too large',{status:413});
 let event;
 try{
  event=await verifyRevenueCatWebhook({
   body,signature:request.headers.get('x-revenuecat-webhook-signature'),
   authorization:request.headers.get('authorization'),expectedAuthorization,
   signingSecret,nowSeconds:Math.floor(now.valueOf()/1000),cryptoApi
  });
 }catch{return new Response('Unauthorized webhook',{status:401})}
 // Events are only triggers. Their entitlement claims are never trusted.
 // A cancellation may still be paid through expiry; re-read provider status.
 try{
  const monthly=await readMonthlyStatus(event.userId);
  const annualEvents=await getVerifiedAnnualEvents(event.userId);
  const premium=reconcileVerifiedPremium({userId:event.userId,now:now.toISOString(),monthly,annualEvents});
  // Optional test-only server persistence hook: receive independently checked
  // expiration values, never webhook-supplied membership claims or credentials.
  // Existing inspection mode deliberately performs no writes.
  if(writeVerifiedSnapshot!==null){
   if(typeof writeVerifiedSnapshot!=='function')throw Error('Trusted snapshot writer required');
   const annual=summarizeVerifiedLedger(annualEvents,{userId:event.userId,now:now.toISOString()});
   const stored=await writeVerifiedSnapshot({
    userId:event.userId,
    monthlyUntil:premium.monthlyActive?monthly.premiumUntil:null,
    annualUntil:annual.premiumActive?annual.premiumUntil:null,
    verifiedAt:now.toISOString()
   });
   if(stored!==true&&stored!==false)throw Error('Snapshot write not confirmed');
  }
  // NEVER return private account IDs, payment references, or member access to webhook caller.
  // This writes only a private snapshot; member entitlements are not granted here.
  return new Response(null,{status:202});
 }catch{
  // Do not acknowledge transient reconciliation failure: provider retries webhook.
  return new Response('Verification unavailable',{status:503});
 }
}

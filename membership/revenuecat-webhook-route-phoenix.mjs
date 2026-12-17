// Phoenix Test only. HTTP-boundary adapter: accepts signed RevenueCat sandbox
// events and re-reads current subscription state. Optional trusted persistence
// can update the isolated test membership via a verified server-side writer.
// This is NOT deployed and may not be used as a production payment endpoint.
import {verifyRevenueCatWebhook} from './revenuecat-webhook-phoenix.mjs';
import {createPhoenixVerifiedReconciler} from './phoenix-verified-reconciliation-service.mjs';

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
  // Reuse the same trusted provider refresh and atomic snapshot pathway
  // intended for later sign-in reconciliation. This is still NOT deployed.
  const reconcile=createPhoenixVerifiedReconciler({
   readMonthlyStatus,getVerifiedAnnualEvents,writeVerifiedSnapshot
  });
  await reconcile({userId:event.userId,now});
  // NEVER return private account IDs, payment references, or member access to webhook caller.
  // Only an explicitly injected trusted server writer can apply verified access.
  return new Response(null,{status:202});
 }catch{
  // Do not acknowledge transient reconciliation failure: provider retries webhook.
  return new Response('Verification unavailable',{status:503});
 }
}

// Phoenix Test: merge independently verified monthly RevenueCat status and
// independently verified annual one-time purchase ledger. This is NOT a receipt
// verifier or a database write; callers must enforce the trusted verification boundary.
import {summarizeVerifiedLedger} from './entitlement-lifecycle-phoenix.mjs';

const validUuid=s=>typeof s==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
const parseDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s)?Date.parse(s):NaN;
const insist=(ok,message)=>{if(!ok)throw Error(message)};
/**
 * If monthly status cannot be freshly reverified, this routine fails closed;
 * it cannot turn an unverified client claim into premium membership access.
 * Annual purchases are independently verified nonrenewing transactions only.
 */
export function reconcileVerifiedPremium({userId,now,monthly,annualEvents=[]}){
 insist(validUuid(userId),'Invalid account');
 const at=parseDate(now);
 insist(Number.isFinite(at),'Invalid server clock');
 insist(monthly&&monthly.userId===userId&&monthly.source==='revenuecat_monthly',
  'Verified RevenueCat monthly status required for same account');
 const checkedAt=parseDate(monthly.verifiedAt);
 insist(Number.isFinite(checkedAt)&&checkedAt<=at+30000&&at-checkedAt<=300000,
  'RevenueCat status too old or invalid');
 insist(typeof monthly.active==='boolean','Invalid monthly active status');
 insist(Array.isArray(annualEvents),'Invalid annual purchase ledger');
 insist(annualEvents.every(x=>x.kind==='annual'),'Only annual verified transactions accepted in annual ledger');
 const annual=summarizeVerifiedLedger(annualEvents,{userId,now});
 let monthlyUntil=null;
 if(monthly.active){
  const expiry=parseDate(monthly.premiumUntil);
  insist(Number.isFinite(expiry)&&expiry>at,'Expired or missing monthly expiration');
  monthlyUntil=new Date(expiry).toISOString();
 } else {
  insist(monthly.premiumUntil===null||Number.isFinite(parseDate(monthly.premiumUntil)),
   'Invalid inactive subscription expiration');
 }
 const paidUntil=[monthlyUntil,annual.premiumUntil].filter(Boolean)
  .sort((a,b)=>Date.parse(b)-Date.parse(a))[0]??null;
 return Object.freeze({
  userId,premiumActive:paidUntil!==null,premiumUntil:paidUntil,
  source:annual.premiumUntil&&(!monthlyUntil||Date.parse(annual.premiumUntil)>Date.parse(monthlyUntil))
   ?'annual_prepaid':monthlyUntil?'monthly_subscription':null,
  monthlyActive:Boolean(monthlyUntil),annualActive:annual.premiumActive
 });
}

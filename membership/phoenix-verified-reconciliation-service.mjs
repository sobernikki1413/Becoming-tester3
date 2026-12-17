// Phoenix Test only; trusted server composition, NOT a deployed route.
// Provider readers MUST independently verify current subscription state and
// purchases. Never accept client-submitted paid status or expiration dates.
import {reconcileVerifiedPremium} from './reconcile-verified-premium-phoenix.mjs';
import {summarizeVerifiedLedger} from './entitlement-lifecycle-phoenix.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function check(ok,msg){if(!ok)throw Error(msg)}
export function createPhoenixVerifiedReconciler({
 readMonthlyStatus,getVerifiedAnnualEvents,writeVerifiedSnapshot=null
}){
 check(typeof readMonthlyStatus==='function'&&typeof getVerifiedAnnualEvents==='function',
  'Trusted provider verification readers required');
 check(writeVerifiedSnapshot===null||typeof writeVerifiedSnapshot==='function',
  'Trusted snapshot writer required');
 return async function reconcile({userId,now=new Date()}){
  check(uuid.test(userId),'Valid authenticated account required');
  check(now instanceof Date&&Number.isFinite(now.valueOf()),'Valid server clock required');
  const timestamp=now.toISOString();
  // Neither provider failure nor an invalid ledger may be interpreted as
  // zero paid access; fail closed and let the caller retry reconciliation.
  const monthly=await readMonthlyStatus(userId);
  const annualEvents=await getVerifiedAnnualEvents(userId);
  const premium=reconcileVerifiedPremium({userId,now:timestamp,monthly,annualEvents});
  const annual=summarizeVerifiedLedger(annualEvents,{userId,now:timestamp});
  const snapshot=Object.freeze({
   userId,monthlyUntil:premium.monthlyActive?premium.monthlyUntil:null,
   annualUntil:annual.premiumActive?annual.premiumUntil:null,verifiedAt:timestamp
  });
  if(writeVerifiedSnapshot===null)
   return Object.freeze({verified:true,stored:false,premium,snapshot});
  const stored=await writeVerifiedSnapshot(snapshot);
  check(stored===true||stored===false,'Snapshot write not confirmed');
  return Object.freeze({verified:true,stored,premium,snapshot});
 };
}

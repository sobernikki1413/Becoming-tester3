// Phoenix Test ONLY: re-read the canonical RevenueCat subscriber with a server-only secret, never trust
// webhook timestamps for monthly access. No DB writes and no purchase operations.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const expected='becoming_premium';
export async function readRevenueCatMonthlyStatus({userId,apiKey,fetcher=fetch,now=new Date()}){
 if(!uuid.test(String(userId||'')))throw Error('Invalid authenticated account identifier');
 // REST reads require a server-held SECRET key, never the public Test Store SDK key.
 // Keep sk_ only in protected server configuration; this module has no client export.
 if(typeof apiKey!=='string'||!/^sk_[A-Za-z0-9_-]{12,}$/.test(apiKey))
  throw Error('RevenueCat server secret API key required');
 if(!(now instanceof Date)||Number.isNaN(now.getTime()))throw Error('Invalid server clock');
 const endpoint='https://api.revenuecat.com/v1/subscribers/'+encodeURIComponent(userId);
 const response=await fetcher(endpoint,{method:'GET',headers:{Authorization:'Bearer '+apiKey,Accept:'application/json'},redirect:'error'});
 if(!response?.ok)throw Error('RevenueCat subscriber read failed');
 const payload=await response.json();
 const entitlement=payload?.subscriber?.entitlements?.[expected];
 if(!entitlement)return {userId,active:false,premiumUntil:null,source:'revenuecat_monthly',verifiedAt:now.toISOString()};
 // Strict: indefinite or unrecognized product entitlements must NEVER be accepted.
 if(entitlement.product_identifier!=='becoming_monthly')throw Error('Unexpected RevenueCat entitlement product');
 const expiry=entitlement.expires_date;
 if(typeof expiry!=='string'||!Number.isFinite(Date.parse(expiry)))throw Error('Indefinite or invalid entitlement expiration');
 const premiumUntil=new Date(expiry).toISOString();
 return {userId,active:Date.parse(premiumUntil)>now.getTime(),premiumUntil,source:'revenuecat_monthly',verifiedAt:now.toISOString()};
}

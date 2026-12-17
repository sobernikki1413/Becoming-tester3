// Phoenix Test only: parameterized server-side PostgreSQL adapter.
// Run exclusively with an isolated trusted DB connection; NEVER ship in the app,
// expose browser credentials, or call this from a client-controlled request.
// The called SQL function writes expiration snapshots ONLY, not memberships.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const iso=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
function goodDate(value){return typeof value==='string'&&iso.test(value)&&Number.isFinite(Date.parse(value))}
export function createPhoenixVerifiedSnapshotWriter({query}){
 if(typeof query!=='function')throw Error('Trusted Postgres query interface required');
 return async ({userId,monthlyUntil,annualUntil,verifiedAt})=>{
  if(!uuid.test(userId)||!goodDate(verifiedAt)||!(monthlyUntil===null||goodDate(monthlyUntil))||!(annualUntil===null||goodDate(annualUntil)))
   throw Error('Invalid verified paid snapshot');
  if(monthlyUntil!==null&&Date.parse(monthlyUntil)<=Date.parse(verifiedAt))throw Error('Monthly expiration is not active');
  if(annualUntil!==null&&Date.parse(annualUntil)<=Date.parse(verifiedAt))throw Error('Annual expiration is not active');
  const sql='select becoming_billing_internal.record_verified_paid_snapshot($1::uuid,$2::timestamptz,$3::timestamptz,$4::timestamptz) as applied';
  const result=await query(sql,[userId,monthlyUntil,annualUntil,verifiedAt]);
  const applied=result?.rows?.[0]?.applied;
  if(typeof applied!=='boolean')throw Error('Unconfirmed private snapshot database write');
  return applied;
 };
}

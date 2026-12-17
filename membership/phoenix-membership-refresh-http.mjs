// Phoenix Test ONLY. Authenticated POST endpoint adapter for a future sign-in
// paid-status refresh. This is NOT deployed or connected to the live website.
// A server verifies the Supabase bearer token and independently reads providers.
// Never accept a user ID, expiration, receipt, or paid-status claim from a client.
const userIdPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function createPhoenixMembershipRefreshHttpHandler({
 authenticateBearer,reconcile,webOrigin,enabled=false
}){
 if(typeof authenticateBearer!=='function'||typeof reconcile!=='function')
  throw Error('Trusted authentication and reconciliation required');
 if(typeof webOrigin!=='string'||!/^https:\/\/[^/]+$/.test(webOrigin))
  throw Error('Trusted HTTPS website origin required');
 const answer=(status,payload)=>new Response(JSON.stringify(payload),{
  status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',
   'Access-Control-Allow-Origin':webOrigin,'Vary':'Origin'}
 });
 return async function handle(request){
  if(!(request instanceof Request))throw Error('Request required');
  // Feature flag intentionally defaults off until sandbox provider verification
  // and test-only server deployment are explicitly approved.
  if(enabled!==true)return answer(503,{error:'Membership refresh unavailable'});
  if(request.headers.get('origin')!==webOrigin)return answer(403,{error:'Origin not allowed'});
  if(request.method==='OPTIONS'){
   const headers=(request.headers.get('access-control-request-headers')||'')
    .toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
   if(request.headers.get('access-control-request-method')!=='POST'
      ||headers.length===0||headers.some(x=>!['authorization','content-type'].includes(x)))
    return answer(403,{error:'Preflight denied'});
   return new Response(null,{status:204,headers:{
    'Access-Control-Allow-Origin':webOrigin,'Access-Control-Allow-Methods':'POST',
    'Access-Control-Allow-Headers':'Authorization, Content-Type','Cache-Control':'no-store',
    'Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers'
   }});
  }
  if(request.method!=='POST')return answer(405,{error:'POST required'});
  if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))
   return answer(415,{error:'JSON required'});
  const bearer=request.headers.get('authorization')||'';
  if(!/^Bearer [A-Za-z0-9._~-]{12,}$/.test(bearer))
   return answer(401,{error:'Authentication required'});
  // No client-provided user_id, premium flag, or expiration is allowed.
  let body;
  try{const raw=await request.text();if(raw.length>64)throw Error('too large');body=JSON.parse(raw)}
  catch{return answer(400,{error:'Invalid request'})}
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==0)
   return answer(400,{error:'Unexpected request fields'});
  let user;
  try{user=await authenticateBearer(bearer.slice(7))}
  catch{return answer(401,{error:'Authentication failed'})}
  if(!userIdPattern.test(user?.id)||user.deleted===true)
   return answer(401,{error:'Authentication failed'});
  try{
   const refreshed=await reconcile({userId:user.id});
   if(refreshed?.verified!==true||refreshed.stored!==true)
    return answer(503,{error:'Verified status not stored'});
   // Do not expose payment IDs, provider transactions, other users' data,
   // or an unconfirmed entitlement. The app reads member status via its
   // protected member-owned status RPC after this refresh.
   return answer(200,{refreshed:true});
  }catch{return answer(503,{error:'Verification unavailable'})}
 };
}

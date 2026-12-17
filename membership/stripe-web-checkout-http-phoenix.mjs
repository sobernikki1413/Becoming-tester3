// Phoenix Test website checkout HTTP handler — not deployed or publicly enabled.
// authenticateBearer MUST verify the current Supabase access token with the auth
// provider (not decode untrusted JWT claims). Never accept a browser user_id.
// No provider secret or SQL service-role key may be exposed to this endpoint caller.
export function createPhoenixCheckoutHttpHandler({
 authenticateBearer,createCheckout,webOrigin
}){
 if(typeof authenticateBearer!=='function'||typeof createCheckout!=='function')
  throw Error('Trusted authentication and checkout functions required');
 if(!/^https:\/\/[^/]+$/.test(webOrigin||''))throw Error('Allowed HTTPS web origin required');
 const response=(status,payload)=>new Response(JSON.stringify(payload),{
  status,headers:{'Content-Type':'application/json','Cache-Control':'no-store',
   'Access-Control-Allow-Origin':webOrigin,'Vary':'Origin'}});
 return async function handle(request){
  if(!(request instanceof Request))throw Error('HTTP request required');
  if(request.headers.get('origin')!==webOrigin)return response(403,{error:'Origin not allowed'});
  // A cross-origin browser must preflight Authorization + JSON before POST.
  // Only grant preflight to our exact trusted web origin and expected headers.
  if(request.method==='OPTIONS'){
   const method=request.headers.get('access-control-request-method');
   const requested=(request.headers.get('access-control-request-headers')||'')
     .split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
   if(method!=='POST'||requested.length===0||
      requested.some(h=>!['authorization','content-type'].includes(h)))
    return response(403,{error:'Preflight not allowed'});
   return new Response(null,{status:204,headers:{
    'Access-Control-Allow-Origin':webOrigin,
    'Access-Control-Allow-Methods':'POST',
    'Access-Control-Allow-Headers':'Authorization, Content-Type',
    'Access-Control-Max-Age':'300',
    'Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers',
    'Cache-Control':'no-store'
   }});
  }
  if(request.method!=='POST')return response(405,{error:'POST required'});
  if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))
   return response(415,{error:'JSON required'});
  const token=request.headers.get('authorization')||'';
  if(!/^Bearer [A-Za-z0-9._~-]{12,}$/.test(token))return response(401,{error:'Authentication required'});
  let member;
  try{member=await authenticateBearer(token.slice(7))}catch{return response(401,{error:'Authentication failed'})}
  if(!member||!member.id||member.deleted===true)return response(401,{error:'Authentication failed'});
  const limit=Number(request.headers.get('content-length')||0);
  if(!Number.isFinite(limit)||limit>2048)return response(413,{error:'Request too large'});
  let body;
  try{
   const raw=await request.text();
   if(raw.length>2048)throw Error('Request too large');
   body=JSON.parse(raw);
  }catch{return response(400,{error:'Invalid request'})}
  // Strict request shape: no prices, redirects, or account identifiers supplied
  // by browser. All pricing comes from trusted server configuration.
  if(!body||typeof body!=='object'||Array.isArray(body)
    ||Object.keys(body).length!==1||!Object.hasOwn(body,'plan')
    ||!['monthly','annual'].includes(body.plan))
    return response(400,{error:'Invalid plan'});
  try{
   const session=await createCheckout({
    authenticatedUserId:member.id,plan:body.plan,
    successUrl:webOrigin+'/membership?checkout=return&session_id={CHECKOUT_SESSION_ID}',
    cancelUrl:webOrigin+'/membership?checkout=cancel'
   });
   // Returns a Stripe-hosted link only; NEVER an access grant.
   return response(200,{checkoutUrl:session.url});
  }catch{
   return response(503,{error:'Checkout unavailable'});
  }
 };
}

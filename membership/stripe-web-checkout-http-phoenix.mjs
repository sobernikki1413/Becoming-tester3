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
  if(request.method!=='POST')return response(405,{error:'POST required'});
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

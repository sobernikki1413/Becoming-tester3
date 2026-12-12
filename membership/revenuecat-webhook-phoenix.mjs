// Phoenix Test webhook boundary — no database writes or paid access grants.
// Validates RevenueCat HMAC against raw bytes before JSON parsing.
// Never accept receipt or event payloads directly from the mobile app.
const enc=new TextEncoder();
const hexToBytes=hex=>{if(!/^[a-f0-9]{64}$/i.test(hex||''))return null;return Uint8Array.from(hex.match(/../g),x=>parseInt(x,16));};
const constantTimeEqual=(a,b)=>{if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a[i]^b[i];return n===0;};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function verifyRevenueCatWebhook({body,signature,authorization,expectedAuthorization,signingSecret,nowSeconds=Math.floor(Date.now()/1000),cryptoApi=crypto}){
 if(!(body instanceof Uint8Array)||body.length===0||body.length>131072)throw Error('Invalid webhook size');
 if(typeof expectedAuthorization!=='string'||expectedAuthorization.length<24||
    typeof authorization!=='string'||!constantTimeEqual(enc.encode(authorization),enc.encode(expectedAuthorization)))throw Error('Webhook authorization failed');
 if(typeof signingSecret!=='string'||signingSecret.length<32)throw Error('HMAC signing secret not configured');
 const matched=/^t=(\d{10}),v1=([a-fA-F0-9]{64})$/.exec(signature||'');
 if(!matched)throw Error('Webhook signature missing');
 const seconds=Number(matched[1]);
 if(!Number.isSafeInteger(seconds)||Math.abs(nowSeconds-seconds)>300)throw Error('Webhook signature expired');
 const key=await cryptoApi.subtle.importKey('raw',enc.encode(signingSecret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const message=new Uint8Array(enc.encode(matched[1]+'.').length+body.length);
 message.set(enc.encode(matched[1]+'.'),0);message.set(body,enc.encode(matched[1]+'.').length);
 const actual=new Uint8Array(await cryptoApi.subtle.sign('HMAC',key,message));
 if(!constantTimeEqual(actual,hexToBytes(matched[2])))throw Error('Webhook signature invalid');
 let payload;try{payload=JSON.parse(new TextDecoder().decode(body))}catch{throw Error('Invalid JSON')}
 const event=payload?.event;
 if(!event||typeof event.id!=='string'||event.id.length<1||event.id.length>256||
    typeof event.type!=='string'||event.type.length>128)throw Error('Invalid event');
 if(!uuid.test(event.app_user_id||''))throw Error('Unexpected account identifier');
 if(event.environment!=='SANDBOX')throw Error('Phoenix accepts sandbox events only');
 // NOT a receipt verification or a grant. Always re-read RevenueCat current customer state
 // using a server-held API key and reconcile in a transaction on the server.
 return Object.freeze({id:event.id,type:event.type,userId:event.app_user_id,productId:typeof event.product_id==='string'?event.product_id:null});
}

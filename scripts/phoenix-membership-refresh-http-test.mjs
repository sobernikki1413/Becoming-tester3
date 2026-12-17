import assert from 'node:assert/strict';
import {createPhoenixMembershipRefreshHttpHandler} from '../membership/phoenix-membership-refresh-http.mjs';
const origin='https://becoming.example.test',userId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let authCount=0,reconcileCount=0;
const auth=async token=>{authCount++;if(token!=='signed.mock.token123')throw Error('invalid');return{id:userId}};
const reconcile=async input=>{reconcileCount++;assert.deepEqual(input,{userId});return{verified:true,stored:true}};
const args={webOrigin:origin,authenticateBearer:auth,reconcile};
const call=(handler,{method='POST',originHeader=origin,token='signed.mock.token123',body={}}={})=>
 handler(new Request('https://phoenix.invalid/refresh',{method,
 headers:{Origin:originHeader,Authorization:'Bearer '+token,'Content-Type':'application/json'},
 ...(method==='POST'?{body:JSON.stringify(body)}:{})}));
const disabled=createPhoenixMembershipRefreshHttpHandler(args);
let res=await call(disabled);assert.equal(res.status,503);
assert.equal(authCount,0);assert.equal(reconcileCount,0);
const enabled=createPhoenixMembershipRefreshHttpHandler({...args,enabled:true});
res=await call(enabled);assert.equal(res.status,200);
assert.deepEqual(await res.json(),{refreshed:true});
assert.equal(reconcileCount,1);
const oldAuth=authCount;
assert.equal((await call(enabled,{originHeader:'https://attacker.test'})).status,403);
assert.equal(authCount,oldAuth);
assert.equal((await call(enabled,{token:'invalid.mock.token123'})).status,401);
for(const body of [{userId},{premium:true},{expiresAt:'2099-01-01'},[],null]){
 assert.equal((await call(enabled,{body})).status,400);
}
assert.equal(reconcileCount,1);
assert.equal((await call(enabled,{method:'GET'})).status,405);
const options=async headers=>enabled(new Request('https://phoenix.invalid/refresh',{
 method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST',
 'Access-Control-Request-Headers':'authorization, content-type',...headers}
}));
assert.equal((await options({})).status,204);
assert.equal((await options({'Access-Control-Request-Method':'DELETE'})).status,403);
assert.equal((await options({'Access-Control-Request-Headers':'x-danger'})).status,403);
const broken=createPhoenixMembershipRefreshHttpHandler({...args,enabled:true,
 reconcile:async()=>{throw Error('provider offline')}});
assert.equal((await call(broken)).status,503);
const unverified=createPhoenixMembershipRefreshHttpHandler({...args,enabled:true,
 reconcile:async()=>({verified:true,stored:false})});
assert.equal((await call(unverified)).status,503);
const wrongUser=createPhoenixMembershipRefreshHttpHandler({...args,enabled:true,
 authenticateBearer:async()=>({id:'not-a-uuid'})});
assert.equal((await call(wrongUser)).status,401);
assert.equal(reconcileCount,1,'Invalid calls cannot trigger provider reconciliation');
console.log('PASS: future sign-in membership refresh remains disabled, rejects client claims and cross-origin requests, requires server-confirmed verification. No external writes.');

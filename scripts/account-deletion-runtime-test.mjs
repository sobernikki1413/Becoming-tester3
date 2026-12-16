import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Execute the actual Edge Function source against inert mock services.
// No real Supabase API, JWT, database or account is accessed.
let source = fs.readFileSync('supabase/functions/delete-account/index.ts','utf8');
source = source.replace(/^import \{ createClient \} from .*;\s*/m,'');
source = source.replace('status: number, data: Record<string, unknown>', 'status, data');
source = source.replace('request) =>', 'request) =>');
source = source.replace('value: string | undefined', 'value');
assert.ok(!source.includes('Record<string'), 'Unexpected TypeScript syntax to handle');

const testUrl='https://aqoaugennciniiwyduxd.supabase.co';
const userId='a5a5a5a5-5555-4555-8555-555555555555';
const user={id:userId,email:'synthetic@example.invalid',email_confirmed_at:'2026-01-01'};
const envBase={SUPABASE_URL:testUrl,SUPABASE_ANON_KEY:'synthetic-public',SUPABASE_SERVICE_ROLE_KEY:'synthetic-secret',BECOMING_EXPECTED_SUPABASE_URL:testUrl};
const cases=[
  {name:'safe Phoenix fallback',env:{BECOMING_EXPECTED_SUPABASE_URL:undefined},status:200,deleted:1,responseDeleted:true},
  {name:'production project without explicit approval',env:{BECOMING_EXPECTED_SUPABASE_URL:undefined,SUPABASE_URL:'https://ojdzrlcsmzuhtnnfbtlm.supabase.co'},status:503,deleted:0},
  {name:'mismatched project',env:{BECOMING_EXPECTED_SUPABASE_URL:'https://ojdzrlcsmzuhtnnfbtlm.supabase.co'},status:503,deleted:0},
  {name:'missing service credential',env:{SUPABASE_SERVICE_ROLE_KEY:undefined},status:503,deleted:0},
  {name:'no bearer token',token:null,status:401,deleted:0},
  {name:'invalid bearer token',token:'bad-token',status:401,deleted:0},
  {name:'missing password',body:{},status:400,deleted:0},
  {name:'wrong password',body:{password:'wrong'},status:401,deleted:0},
  {name:'wrong signed-in account',differentUser:true,status:401,deleted:0},
  {name:'failed admin deletion',deleteFails:true,status:409,deleted:1},
  {name:'valid own-account deletion',status:200,deleted:1,responseDeleted:true},
  {name:'reject GET',method:'GET',status:405,deleted:0},
  {name:'CORS preflight',method:'OPTIONS',status:204,deleted:0}
];
for(const test of cases){
 let handler=null,deleteCalls=[],adminClients=0;
 const env={...envBase,...(test.env??{})};
 const createClient=(_url,key)=> key==='synthetic-secret'
   ? (adminClients++,{auth:{admin:{deleteUser:async(id,soft)=>{deleteCalls.push({id,soft});return {error:test.deleteFails?new Error('synthetic failure'):null};}}}})
   : {auth:{
     getUser:async(token)=> token==='ok-token'?{data:{user},error:null}:{data:null,error:new Error('invalid token')},
     signInWithPassword:async({email,password})=>password==='correct'&&email===user.email?{data:{user:test.differentUser?{...user,id:'other-user'}:user},error:null}:{data:null,error:new Error('wrong password')}
   }};
 const sandbox={
   createClient,
   Deno:{env:{get:key=>env[key]},serve:fn=>{handler=fn;}},
   Response,
   console
 };
 vm.runInNewContext(source,sandbox,{filename:'delete-account/index.ts',timeout:1000});
 assert.equal(typeof handler,'function');
 const method=test.method??'POST';
 const token=test.token===undefined?'ok-token':test.token;
 const request={
   method,
   headers:new Headers(token?{Authorization:'Bearer '+token}:{}),
   json:async()=> test.body===undefined?{password:'correct'}:test.body
 };
 const result=await handler(request);
 assert.equal(result.status,test.status,test.name);
 assert.equal(deleteCalls.length,test.deleted,test.name+' delete count');
 for(const call of deleteCalls) assert.deepEqual(call,{id:userId,soft:false},test.name+' target identity');
 if(test.responseDeleted) assert.equal((await result.json()).deleted,true,test.name);
 console.log('PASS:',test.name);
}
console.log('PASS: account deletion mocked runtime scenarios; no live accounts contacted.');

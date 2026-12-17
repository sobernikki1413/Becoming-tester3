import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Execute the actual account-deletion UI handler against inert DOM/auth/storage mocks.
// Never contacts Supabase, deletes accounts, or accesses private recovery records.
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('function becomingOpenAccountDeletion(){');
const end=html.indexOf('\nasync function signOut(){',start);
assert.ok(start>=0&&end>start,'Expected deletion UI handler');
const source=html.slice(start,end);
const accountId='synthetic-account-one';

async function exercise({signedIn=true,sessionId=accountId,serverDeleted=false,serverError=null,accountSwitch=false}={}){
 const removed=[];
 let invokeCount=0,signoutCount=0,clearCount=0,screenMessage='';
 let handler=null;
 const password={value:'synthetic-password'};
 const status={textContent:''};
 const cancel={disabled:false,addEventListener(){}};
 const submit={disabled:false};
 const form={
   querySelector(selector){
     if(selector==='button[type="button"]')return cancel;
     if(selector==='button[type="submit"]')return submit;
     if(selector==='input')return password;
     if(selector==='[role="status"]')return status;
     throw Error('Unexpected selector: '+selector);
   },
   addEventListener(event,fn){if(event==='submit')handler=fn;}
 };
 const dialog={
   className:'',innerHTML:'',
   setAttribute(){},
   querySelector(selector){if(selector==='form')return form;throw Error(selector);},
   addEventListener(){},
   showModal(){},
   close(){this.closed=true;},
   remove(){}
 };
 const account={id:accountId};
 const supabaseClient={
   auth:{
     getSession:async()=>({data:{session:{user:{id:sessionId},access_token:'synthetic-token'}},error:null}),
     signOut:async()=>{signoutCount++;return {error:null}}
   },
   functions:{invoke:async(name,opts)=>{
     assert.equal(name,'delete-account');
     assert.equal(opts.body.password,'synthetic-password');
     invokeCount++;
     return {data:{deleted:serverDeleted},error:serverError};
   }}
 };
 const ctx={
   activeUser:signedIn?account:null,
   supabaseClient,
   becomingLocallyLocked:false,
   document:{createElement:()=>dialog,body:{append(){}}},
   cloudSections:['checkins','journal'],
   pendingStorageKey:id=>'pending_'+id,
   becomingLockKey:id=>'lock_'+id,
   localStorage:{removeItem:key=>removed.push(key)},
   becomingClearAccountView(){clearCount++;ctx.activeUser=null},
   authScreen(_mode,message){screenMessage=message},
 };
 vm.createContext(ctx);
 vm.runInContext(source,ctx);
 ctx.becomingOpenAccountDeletion();
 if(!signedIn)return {dialog,removed,invokeCount,signoutCount,clearCount,screenMessage};
 assert.equal(typeof handler,'function','Delete form must install submit handler');
 if(accountSwitch)ctx.activeUser={id:'synthetic-account-two'};
 await handler({preventDefault(){}});
 return {dialog,removed,invokeCount,signoutCount,clearCount,screenMessage,status:status.textContent,password:password.value};
}

let r=await exercise({signedIn:false});
assert.equal(r.invokeCount,0);
assert.equal(r.dialog.closed,undefined);

r=await exercise({serverDeleted:false});
assert.equal(r.invokeCount,1);
assert.equal(r.removed.length,0,'Unconfirmed deletion must not erase local records');
assert.match(r.status,/could not be confirmed/i);
assert.equal(r.signoutCount,0);
assert.equal(r.password,'','Password must be cleared from dialog memory');

r=await exercise({serverDeleted:false,serverError:{context:{status:401}}});
assert.match(r.status,/password or session could not be verified/i);
assert.equal(r.removed.length,0);

r=await exercise({serverDeleted:true,sessionId:'synthetic-account-two'});
assert.equal(r.invokeCount,0,'Session mismatch must not invoke deletion');
assert.equal(r.removed.length,0);

r=await exercise({serverDeleted:true,accountSwitch:true});
assert.equal(r.invokeCount,0,'Changed account must not invoke deletion');
assert.equal(r.removed.length,0);

r=await exercise({serverDeleted:true});
assert.equal(r.invokeCount,1);
assert.equal(r.clearCount,1);
assert.equal(r.signoutCount,1);
assert.equal(r.removed.length,5);
assert.ok(r.removed.every(x=>x.includes(accountId)),'Must only scrub deleted account keys');
assert.match(r.screenMessage,/account was deleted/i);
console.log('PASS: isolated account-deletion UI sign-in, wrong password, unconfirmed response, session isolation, and successful cache cleanup; no network or real users.');

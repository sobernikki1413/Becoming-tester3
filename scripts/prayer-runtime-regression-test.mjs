import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=fs.readFileSync('index.html','utf8');
const begin=html.indexOf('async function becomingReadMemberPrayer(number){');
const end=html.indexOf('\nfunction becomingPrayerIsFavorite',begin);
assert(begin>=0&&end>begin,'The member reader must exist');
const readerSource=html.slice(begin,end);

async function simulate({signedIn=true,locked=false,serverBody=null,serverError=null,changedSession=false,changedUser=false,changedPage=false,disconnected=false,requestedNumber=6}={}){
 const output={textContent:'',isConnected:true};
 const user=signedIn?{id:'fictional-account'}:null;
 let resolveRPC;
 const context={
  activeUser:user,cloudReady:true,becomingLocallyLocked:locked,
  cloudEpoch:1,page:'prayers',supabaseClient:{rpc:()=>new Promise(r=>{resolveRPC=r})},
  becomingPrayerCatalog:[{number:6,free:false},{number:3,free:true}],
  el:id=>id==='becoming-member-prayer-6'?output:null,
  Number
 };
 vm.createContext(context);
 vm.runInContext(readerSource,context);
 const pending=context.becomingReadMemberPrayer(requestedNumber);
 if(resolveRPC){
  if(changedSession)context.cloudEpoch=2;
  if(changedUser)context.activeUser={id:'another-fictional-account'};
  if(changedPage)context.page='home';
  if(disconnected)output.isConnected=false;
  resolveRPC({data:serverBody,error:serverError});
 }
 await pending;
 return {output:output.textContent,called:!!resolveRPC};
}

let result=await simulate({signedIn:false});
assert.equal(result.called,false,'A signed-out request must not call member RPC');
assert.match(result.output,/Sign in/);
result=await simulate({locked:true});
assert.equal(result.called,false,'Private-lock state must not call member RPC');
result=await simulate({serverBody:null});
assert.match(result.output,/not available/,'Missing access must not display a paid prayer');
result=await simulate({serverError:{code:'42501'}});
assert.match(result.output,/could not be opened/,'Denied RPC must not show a prayer');
result=await simulate({serverError:{code:'PGRST202'}});
assert.match(result.output,/not installed/,'Missing test function should be explained');
result=await simulate({serverBody:'FICTIONAL PREMIUM PRAYER'});
assert.equal(result.output,'FICTIONAL PREMIUM PRAYER','A verified RPC result may render as plain text');
result=await simulate({serverBody:'DO NOT DISPLAY',changedSession:true});
assert.notEqual(result.output,'DO NOT DISPLAY','A changed session must reject stale replies');
result=await simulate({serverBody:'PRIVATE BODY',changedUser:true});
assert.notEqual(result.output,'PRIVATE BODY','A different signed-in user must not receive a previous account reply');
result=await simulate({serverBody:'PRIVATE BODY',changedPage:true});
assert.notEqual(result.output,'PRIVATE BODY','Leaving the prayers page must reject stale replies');
result=await simulate({serverBody:'PRIVATE BODY',disconnected:true});
assert.notEqual(result.output,'PRIVATE BODY','Unmounted reader must reject replies');
result=await simulate({requestedNumber:3,serverBody:'NO'});
assert.equal(result.called,false,'Free-prayer IDs must never call the premium RPC');
result=await simulate({requestedNumber:55,serverBody:'NO'});
assert.equal(result.called,false,'Out-of-range IDs must never call the premium RPC');
result=await simulate({requestedNumber:6,serverBody:'<script>fictional attack</script>'});
assert.equal(result.output,'<script>fictional attack</script>','Reader returns plain text, not HTML rendering');
console.log('PASS: thirteen isolated prayer-reader scenarios (fictional data only; no database calls).');

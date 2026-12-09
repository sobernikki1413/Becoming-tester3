import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('async function becomingStartTrial(){');
const end=html.indexOf('\nasync function showMembershipStatus()',start);
assert(start>=0&&end>start,'Expected existing trial handler');
const source=html.slice(start,end);
assert.match(html,/const becomingPhoenixTrialEnabled=true;/,'Test-only trial must be enabled explicitly');
assert.match(html,/const becomingMembershipMutationsEnabled=false;/,'Billing mutations remain off');
assert.match(html,/onclick="becomingStartTrial\(\)"/,'Trial button must be attached');

async function runScenario({signedIn=true,allow=true,error=null,data='2035-01-03T00:00:00Z',switchUser=false,changeEpoch=false,holdRpc=false}={}){
 const output={textContent:'',isConnected:true};
 let calls=0,refreshes=0,resolveRpc;
 const response=holdRpc?new Promise(resolve=>{resolveRpc=resolve}):Promise.resolve({data,error});
 const sandbox={
  becomingPhoenixTrialEnabled:true,becomingTrialRequestInFlight:false,cloudEpoch:1,
  activeUser:signedIn?{id:'fictional'}:null,
  el:(id)=>id==='becoming-trial-result'?output:null,
  confirm:()=>allow,
  supabaseClient:{rpc:async(name)=>{assert.equal(name,'becoming_start_trial');calls++;return response}},
  showMembershipStatus:()=>{refreshes++},
  Date
 };
 vm.createContext(sandbox);
 vm.runInContext(source,sandbox);
 const running=sandbox.becomingStartTrial();
 if(holdRpc){
  await Promise.resolve();
  const duplicate=sandbox.becomingStartTrial();
  await duplicate;
  if(switchUser)sandbox.activeUser={id:'other-fictional'};
  if(changeEpoch)sandbox.cloudEpoch++;
  resolveRpc({data,error});
 }
 await running;
 return {message:output.textContent,calls,refreshes,inFlight:sandbox.becomingTrialRequestInFlight};
}
let r=await runScenario({signedIn:false});
assert.equal(r.calls,0);
r=await runScenario({allow:false});
assert.equal(r.calls,0);
r=await runScenario({});
assert.match(r.message,/trial is active until/);
assert.equal(r.calls,1);
assert.equal(r.refreshes,1);
r=await runScenario({error:{code:'P0001'}});
assert.match(r.message,/Trial could not be started/);
assert.equal(r.refreshes,0);
r=await runScenario({data:'bad date'});
assert.match(r.message,/could not be displayed/);
r=await runScenario({holdRpc:true});
assert.equal(r.calls,1,'Double click must not start two requests');
assert.equal(r.inFlight,false);
r=await runScenario({holdRpc:true,switchUser:true});
assert.equal(r.refreshes,0,'Account swap must not update new account');
r=await runScenario({holdRpc:true,changeEpoch:true});
assert.equal(r.refreshes,0,'Stale session must not update screen');

console.log('PASS: eight simulated trial scenarios, no database calls or payments.');

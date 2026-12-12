import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('async function showMembershipStatus(){');
const end=html.indexOf('\nasync function ',start+10);
assert(start>=0 && end>start,'Membership status reader must exist');
const source=html.slice(start,end);
const future='2035-06-20T00:00:00Z';
const past='2020-01-02T00:00:00Z';

async function simulate({signedIn=true,status=null,statusError=null,fallback=null,fallbackError=null,changedUser=false,changedEpoch=false}={}){
 const elStatus={textContent:'',isConnected:true};
 const account={id:'fictional-account'};
 const calls=[];
 const ctx={
   activeUser:signedIn?account:null,
   cloudEpoch:1,
   el:id=>id==='becoming-plan-status'?elStatus:null,
   supabaseClient:{rpc:async(name)=>{
     calls.push(name);
     if(name==='becoming_my_membership_status')return {data:status,error:statusError};
     if(name==='becoming_has_premium_access')return {data:fallback,error:fallbackError};
     throw Error('Unexpected RPC: '+name);
   }},
   Date
 };
 vm.createContext(ctx);
 vm.runInContext(source,ctx);
 const pending=ctx.showMembershipStatus();
 if(changedUser)ctx.activeUser={id:'different-account'};
 if(changedEpoch)ctx.cloudEpoch=2;
 await pending;
 return {message:elStatus.textContent,calls};
}

let r=await simulate({signedIn:false});
assert.match(r.message,/sign in/i);
assert.equal(r.calls.length,0);

r=await simulate({status:null});
assert.match(r.message,/No membership record was found/);
assert.deepEqual(r.calls,['becoming_my_membership_status']);

r=await simulate({status:{trial_started_at:null,trial_ends_at:null,trial_used:false,premium_until:null}});
assert.match(r.message,/trial has not started/);

r=await simulate({status:{trial_started_at:past,trial_ends_at:future,trial_used:true,premium_until:null}});
assert.match(r.message,/Premium trial is active/);

r=await simulate({status:{trial_started_at:null,trial_ends_at:null,trial_used:false,premium_until:future,premium_source:'scholarship'}});
assert.match(r.message,/Premium membership active/);
r=await simulate({status:{premium_until:future,plan_tier:'accessibility',plan_period:'annual'}});
assert.match(r.message,/Accessibility \(annual\) — Premium membership active/);
r=await simulate({status:{premium_until:future,plan_tier:'untrusted',plan_period:'annual'}});
assert.doesNotMatch(r.message,/untrusted|undefined/);

r=await simulate({status:{trial_started_at:past,trial_ends_at:past,trial_used:true,premium_until:null}});
assert.match(r.message,/trial has already been used/);

r=await simulate({statusError:{code:'PGRST202'},fallback:true});
assert.match(r.message,/Premium access is active/);
assert.deepEqual(r.calls,['becoming_my_membership_status','becoming_has_premium_access']);

r=await simulate({statusError:{code:'PGRST202'},fallback:false});
assert.match(r.message,/Free access/);

r=await simulate({statusError:{code:'PGRST202'},fallbackError:{code:'42501'}});
assert.match(r.message,/temporarily unavailable/);

r=await simulate({status:{premium_until:future},changedUser:true});
assert.doesNotMatch(r.message,/Premium membership active/);

r=await simulate({status:{premium_until:future},changedEpoch:true});
assert.doesNotMatch(r.message,/Premium membership active/);

assert.match(html,/const becomingMembershipMutationsEnabled=false;/,'Paid and cancellation mutations remain disabled');
assert.match(html,/const becomingPhoenixTrialEnabled=true;/,'No-card test trial is enabled only in the test app');
assert.doesNotMatch(html,/becoming_cancel_manual_membership|async function becomingCancelMembership\(/,'Unimplemented legacy manual cancellation must not be present');
assert.match(html,/Membership cancellation will use the approved payment provider/,'Cancel message must explain pending compliant flow');
assert.match(html,/One Premium membership, two payment choices/,'Single membership must be presented');
assert.ok(html.includes('<h5>Monthly Membership</h5><p class="becoming-plan-price">$4.99'),'Monthly price must be displayed');
assert.ok(html.includes('<h5>Annual Membership</h5><p class="becoming-plan-price">$39.99'),'Annual pass price must be displayed');
assert.match(html,/One payment for 12 months; no automatic renewal/,'Annual must be nonrenewing');
assert.match(html,/\.becoming-plan-options\{display:grid;grid-template-columns:minmax\(0,1fr\)/,'Membership options must stack on narrow screens');
assert.equal(html.includes('<table class="membership-pricing"'),false,'Cramped three-column pricing table must not be rendered');
assert.equal(html.includes('previewBecomingTier('),false,'Retired tier preview must not exist');
assert.match(html,/No payments or subscriptions are enabled in Phoenix Test/,'Test-only billing notice required');
console.log('PASS: isolated membership-status scenarios, two-price preview and cancellation-safety guards; no network calls, payment changes, or real accounts.');

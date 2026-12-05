import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Isolated, fictional storage fixtures. No Supabase/network/member accounts.
const html=fs.readFileSync('index.html','utf8');
const begin=html.indexOf('function becomingScrubSyncedCache(userId){');
const finish=html.indexOf('\nfunction becomingClearAccountView(){',begin);
assert(begin>=0&&finish>begin,'Privacy cache cleanup must exist');
const source=html.slice(begin,finish);
function testCase(pendingText){
 const records=new Map([
  ['becoming_cloud_cache_v1_accountA_checkins','synced'],
  ['becoming_cloud_cache_v1_accountA_reflections','draft'],
  ['becoming_cloud_cache_v1_accountB_checkins','another account']
 ]);
 if(pendingText!==undefined)records.set('becoming_unsynced_v2_accountA',pendingText);
 const storage={
  getItem:key=>records.has(key)?records.get(key):null,
  removeItem:key=>records.delete(key)
 };
 const context={localStorage:storage,cloudSections:['checkins','reflections'],pendingStorageKey:id=>'becoming_unsynced_v2_'+id,console:{warn:()=>{}}};
 vm.createContext(context);
 new vm.Script(source).runInContext(context);
 const result=context.becomingScrubSyncedCache('accountA');
 return {result,records};
}
let test=testCase();
assert.equal(test.result.removed,2);
assert.equal(test.records.has('becoming_cloud_cache_v1_accountA_checkins'),false);
assert.equal(test.records.has('becoming_cloud_cache_v1_accountB_checkins'),true);

test=testCase(JSON.stringify({reflections:{records:[{text:'fictional unsynced entry'}]}}));
assert.equal(test.result.removed,1);
assert.equal(test.result.preserved,1);
assert.equal(test.records.has('becoming_cloud_cache_v1_accountA_reflections'),true);
assert.equal(test.records.has('becoming_unsynced_v2_accountA'),true);
assert.equal(test.records.has('becoming_cloud_cache_v1_accountB_checkins'),true);

test=testCase('invalid-json');
assert.equal(test.result.skipped,true,'Invalid pending data must block cleanup');
assert.equal(test.records.has('becoming_cloud_cache_v1_accountA_checkins'),true);
assert.equal(test.records.has('becoming_cloud_cache_v1_accountA_reflections'),true);

const startReview=html.indexOf('async function reviewUnsyncedChanges(){');
const endReview=html.indexOf('\nlet becomingLocallyLocked=false;',startReview);
assert(startReview>=0&&endReview>startReview);
const review=html.slice(startReview,endReview);
assert.doesNotMatch(review,/mergedRecords\s*\(/,'Conflict review must not silently merge changed/deleted records');
assert.match(review,/Automatic merge is disabled/);
assert.match(html,/becomingLocallyLocked=localStorage\.getItem\(becomingLockKey\(user\.id\)\)==='1'/);
assert.match(html,/becomingScrubSyncedCache\(departingAccountId\)/);
assert.match(html,/becomingOpenGuestHelp/);


// Inspect pure authentication decisions without contacting Supabase.
function extractPureFunction(name){
 const start=html.indexOf('function '+name+'(');
 assert(start>=0,'Missing authentication helper '+name);
 const open=html.indexOf('{',start);
 assert(open>start);
 let depth=0,end=-1;
 for(let i=open;i<html.length;i++){
  if(html[i]==='{')depth++;
  else if(html[i]==='}'&&--depth===0){end=i+1;break}
 }
 assert(end>open);
 return html.slice(start,end);
}
const authContext={};
vm.createContext(authContext);
for(const name of ['becomingEmailVerified','becomingSessionNeedsReverification']){
 new vm.Script(extractPureFunction(name)).runInContext(authContext);
}
assert.equal(authContext.becomingEmailVerified({email_confirmed_at:'2026-12-05T14:00:00Z'}),true);
assert.equal(authContext.becomingEmailVerified({email_confirmed_at:null}),false);
assert.equal(authContext.becomingEmailVerified({}),false);
assert.equal(authContext.becomingEmailVerified(null),false);
assert.equal(authContext.becomingSessionNeedsReverification({status:401}),true);
assert.equal(authContext.becomingSessionNeedsReverification({code:'session_expired'}),true);
assert.equal(authContext.becomingSessionNeedsReverification({code:'invalid_jwt'}),true);
assert.equal(authContext.becomingSessionNeedsReverification({status:429}),false);
assert.equal(authContext.becomingSessionNeedsReverification({message:'network unavailable'}),false);
assert.match(html,/async function becomingRecheckSession\(\)/);
assert.match(html,/supabaseClient\.auth\.getUser\(\)/);
assert.match(html,/document\.addEventListener\('visibilitychange'/);
assert.match(html,/window\.addEventListener\('focus',becomingRecheckSession\)/);
assert.match(html,/if\(becomingRequireConfirmedEmail\(user\)\)return/);
assert.match(html,/if\(form\.dataset\.submitting==='true'\)return/);
console.log('PASS: fictional email verification, expired-session classification, resume checks and signup deduplication guards.');

console.log('PASS: fictional synced/unsynced/corrupt storage scenarios, account separation, lock and conflict guards.');
console.log('NOTE: Simulated unit/static tests only; native devices and actual authentication remain untested.');

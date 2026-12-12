import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';

// Execute only after prepare:web. These checks inspect local build assets,
// never connect to a backend, create accounts, or perform payments.
const dir='www';
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
for(const file of ['index.html','sw.js','revenuecat-phoenix.js']){
 assert(fs.existsSync(path.join(dir,file)), 'Prepared web bundle missing '+file);
}
const html=read('index.html');
const worker=read('sw.js');
const revenuecatAdapter=read('revenuecat-phoenix.js');
assert.ok(html.includes('<script defer src="./revenuecat-phoenix.js"></script>'),'Phoenix native adapter must load from prepared shell');
assert.match(revenuecatAdapter,/test_foGGwNgbwxytGrLliOwnnIlFjWw/,'Prepared native adapter must use Test Store key');
assert.match(revenuecatAdapter,/becomingRevenueCatTest/,'Native test diagnostic adapter missing');
const revenuecatSource=fs.readFileSync('src/revenuecat-phoenix.js','utf8');
assert.ok(!revenuecatSource.includes('Purchases.purchasePackage(')&&!revenuecatSource.includes('Purchases.purchaseProduct('),'Native adapter must not call purchase methods');
const source=fs.readFileSync('index.html','utf8');
assert.equal(html,source,'Prepared app shell is stale. Run npm run prepare:web.');
assert.equal(worker,fs.readFileSync('sw.js','utf8'),'Prepared offline service worker is stale.');
assert.match(html,/https:\/\/aqoaugennciniiwyduxd\.supabase\.co/,'Prepared build must reference Phoenix Test backend');
assert.doesNotMatch(html,/ojdzrlcsmzuhtnnfbtlm|sb_publishable_X1s-4QeZ325imP38Xs1PWg_Vtvdd_hu/,'Production backend detected in bundle');
assert.doesNotMatch(html,/https:\/\/cash\.app\/|becoming_request_cashapp_payment|becoming_admin_approve_cashapp_payment/i,'Live payment path detected in bundle');
assert.match(html,/becomingOpenGuestHelp/,'Guest Help Me Now must be available');
assert.match(html,/function becomingScrubSyncedCache\(userId\)/,'Account cache privacy cleanup missing');
assert.match(worker,/url\.origin!==self\.location\.origin/,'Offline worker must reject cross-origin caching');
assert.match(worker,/request\.method!=='GET'/,'Offline worker must reject mutating requests');
assert.doesNotMatch(worker,/recovery_records|becoming_unsynced_v2_/,'Offline worker must not cache private records');
assert.ok(worker.includes("request.headers.has('Authorization')"),'Authenticated requests must bypass public cache');
assert.ok(worker.includes("if(url.search!==''||"),'Query variants must bypass public cache');
assert.ok(worker.includes('status:503'),'Missing offline shell must return an explicit fallback');
assert.ok(html.includes('const becomingMembershipMutationsEnabled=false;'),'Payments and cancellation must remain disabled');
assert.ok(html.includes('const becomingPhoenixTrialEnabled=true;'),'Test trial must have explicit gate');
for(const [i,m] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
 .filter(([,attrs])=>!/\bsrc\s*=/.test(attrs)).entries()){
 new vm.Script(m[2],{filename:'prepared-inline-'+(i+1)});
}
// Exercise the actual backup helpers using synthetic records only.
const {webcrypto}=await import('node:crypto');
const helpers=['becomingBackupKey','becomingEncryptBackup','becomingDecryptBackup'].map(name=>{
 const line=html.split('\n').find(line=>line.includes('async function '+name+'('));
 assert.ok(line,'Missing backup helper '+name);
 return line.slice(line.indexOf('async function '+name+'('));
}).join('\n');
const ctx=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array});
vm.runInContext(helpers,ctx);
const fixture={account:'synthetic-account',data:{reflections:[{text:'Synthetic QA record'}]}};
const password='synthetic-test-password';
const encrypted=await ctx.becomingEncryptBackup(fixture,password);
assert.equal(JSON.stringify(encrypted).includes('Synthetic QA record'),false);
assert.equal(JSON.stringify(await ctx.becomingDecryptBackup(encrypted,password)),JSON.stringify(fixture));
await assert.rejects(()=>ctx.becomingDecryptBackup(encrypted,'incorrect-password'));
const tampered=JSON.parse(JSON.stringify(encrypted));tampered.ciphertext[0]^=1;
await assert.rejects(()=>ctx.becomingDecryptBackup(tampered,password));
const second=await ctx.becomingEncryptBackup(fixture,password);
assert.notDeepEqual(Array.from(encrypted.salt),Array.from(second.salt));
console.log('PASS: synthetic encrypted backup round trip, wrong password, tampering and randomized salt.');
const config=JSON.parse(fs.readFileSync('capacitor.config.json','utf8'));
assert.equal(config.webDir,dir);
assert.match(config.appName,/Test/);
console.log('PASS: prepared Phoenix Test web shell, service worker, backend/payment guards and inline scripts.');
console.log('NOT tested: npm dependencies, actual Android/iOS behavior, offline device launch, authentication or database policies.');

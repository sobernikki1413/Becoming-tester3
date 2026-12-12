import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Synthetic native adapter test only: no RevenueCat network, credentials, devices or purchases.
const original = fs.readFileSync('src/revenuecat-phoenix.js','utf8');
const html = fs.readFileSync('index.html','utf8');
assert.match(html,/dispatchEvent\(new CustomEvent\('becoming:billing-account-in'/);
assert.match(html,/dispatchEvent\(new Event\('becoming:billing-account-out'/);
assert.ok(!original.includes('Purchases.purchasePackage(')&&!original.includes('Purchases.purchaseProduct('));
const events = new Map(), calls = [];
const win = {
 addEventListener(name, callback){ events.set(name,callback) },
 becomingRevenueCatTest:null
};
const Purchases={
 setLogLevel:async()=>calls.push('level'),
 configure:async({appUserID,apiKey})=>{assert.equal(apiKey,'test_sample');calls.push('configure:'+appUserID)},
 logIn:async({appUserID})=>calls.push('login:'+appUserID),
 logOut:async()=>calls.push('logout'),
 getOfferings:async()=>({current:{identifier:'default',availablePackages:[{identifier:'$rc_monthly'}]}})
};
const source=original.replace(/^import .*;\s*$/gm,'').replace('__BECOMING_REVENUECAT_TEST_KEY__',JSON.stringify('test_sample'));
const context=vm.createContext({window:win,Capacitor:{isNativePlatform:()=>true},Purchases,LOG_LEVEL:{WARN:'warn'},console});
vm.runInContext(source+'\n;globalThis.__flush=()=>taskQueue;',context);
const a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
events.get('becoming:billing-account-in')({detail:{userId:a}});
await context.__flush();
assert.ok(calls.includes('configure:'+a));
const offering=await win.becomingRevenueCatTest.inspectMonthlyOffering(a);
assert.equal(offering.monthlyAvailable,true);assert.equal(offering.purchasesEnabled,false);
events.get('becoming:billing-account-out')({});
await context.__flush();
assert.equal(calls.at(-1),'logout');
events.get('becoming:billing-account-in')({detail:{userId:b}});
await context.__flush();
assert.equal(calls.at(-1),'login:'+b);
await assert.rejects(()=>win.becomingRevenueCatTest.inspectMonthlyOffering(a),/Account mismatch/);
events.get('becoming:billing-account-out')({});
await context.__flush();
assert.equal(calls.at(-1),'logout');
const count=calls.length;
events.get('becoming:billing-account-in')({detail:{userId:a}});
events.get('becoming:billing-account-out')({});
await context.__flush();
assert.equal(calls.length,count,'Immediate sign-out must cancel pending identification');
console.log('PASS: synthetic native RevenueCat identity, account switching, sign-out and monthly offering; purchases disabled.');

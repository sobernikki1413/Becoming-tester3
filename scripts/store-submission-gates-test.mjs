import assert from 'node:assert/strict';
import fs from 'node:fs';
const checks=JSON.parse(fs.readFileSync('release/store-submission-verification.json','utf8'));
const gate=fs.readFileSync('scripts/check-production-readiness.mjs','utf8');
assert.equal(checks.schemaVersion,1);
const required=[
 'productionBackendAudited','productionAccountDeletionVerified',
 'realDeviceAndroidPassed','realDeviceIosPassed','nativeBillingSandboxVerified',
 'privacyDisclosuresReviewed','appStoreListingApproved',
 'googlePlayListingApproved','ownerReleaseApproved'
];
for(const key of required){
 assert.equal(typeof checks[key],'boolean','Explicit release gate required: '+key);
 assert.match(gate,new RegExp(key),'Release guard must inspect '+key);
}
for(const key of ['privacyPolicyUrl','accountDeletionUrl','supportUrl']){
 assert.ok(checks[key]===null||typeof checks[key]==='string','URL must be null or string: '+key);
 assert.match(gate,new RegExp(key),'Release guard must inspect '+key);
}
assert.equal(checks.ownerReleaseApproved,false,'Phoenix Test must not preapprove public release');
assert.equal(checks.nativeBillingSandboxVerified,false,'Synthetic checks are not provider sandbox testing');
assert.match(gate,/submission\[key\] === true/,'Every release gate requires explicit approval');
assert.match(gate,/url\.protocol==='https:'/,'Privacy/support URL must use HTTPS');
console.log('PASS: real-world submission evidence and privacy URLs remain fail-closed in Phoenix Test.');

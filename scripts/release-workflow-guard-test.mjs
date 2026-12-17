import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const [file,platform] of [
 ['.github/workflows/becoming-android-signed-release.yml','android'],
 ['.github/workflows/becoming-ios-signed-release.yml','ios']
]){
 const content=fs.readFileSync(file,'utf8');
 assert.match(content,/workflow_dispatch:/,'Store signing must be manually triggered');
 assert.doesNotMatch(content,/^  push:/m,'Signing must never run from an ordinary push');
 assert.match(content,/github\.ref == 'refs\/heads\/mobile-phoenix-test-20261203'/,
  'Signing must remain limited to protected preparation branch');
 assert.match(content,/environment: (android|ios)-release/,'Protected release environment required');
 assert.match(content,/node scripts\/check-production-readiness\.mjs/,
  'Production readiness check must run before signed packaging');
 assert.match(content,/npm run prepare:production/,'Only verified production bundler is permitted');
 assert.doesNotMatch(content,/upload-testflight|deploy-pages|supabase deploy|stripe checkout|publishRelease/,
  'No automatic publication or payment activation');
 assert.match(content,/retention-days: 7/,'Artifacts require limited retention');
 if(platform==='ios'){
  assert.match(content,/generic\/platform=iOS'/,'Physical iOS archive required');
  assert.doesNotMatch(content,/CODE_SIGNING_ALLOWED=NO/,'Store archive cannot be unsigned');
  assert.match(content,/com\.moonlitharbor\.becoming/,'Approved app identifier required');
  assert.match(content,/BECOMING_APPSTORE_API_KEY_P8/,'Protected Apple credentials required');
 }else{
  assert.match(content,/BECOMING_UPLOAD_KEYSTORE_BASE64/,'Protected Android keystore required');
 }
}
console.log('PASS: both store signing workflows are manual, production-guarded, secret-protected and nonpublishing.');

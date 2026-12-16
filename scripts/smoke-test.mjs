import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attrs]) => !/\bsrc\s*=/.test(attrs));
assert(inlineScripts.length > 0, 'Expected inline app scripts');
for (const [i, item] of inlineScripts.entries()) {
  new vm.Script(item[2], { filename: `index.html:inline-script-${i+1}` });
}
assert.match(html, /https:\/\/aqoaugennciniiwyduxd\.supabase\.co/);
assert.doesNotMatch(html, /ojdzrlcsmzuhtnnfbtlm\.supabase\.co/);
assert.match(html, /age_13_confirmed:true/);
assert.match(html, /id="auth-username"/);
assert.match(html, /Private test copy:/);
assert.match(html, /initAuth\(\);/);
assert.match(html, /becoming_quickstart_seen_device_v1/, 'Guide must track a single welcome per device');
assert.match(html, /becoming_quickstart_seen_v1_'\+activeUser\.id/, 'Previously seen guides must stay dismissed');
assert.match(html, /Open Quick Start Guide/, 'Guide must remain reopenable in More');
console.log(`PASS: ${inlineScripts.length} inline scripts parse, test backend and signup markers verified.`);
console.log('Real sign-in, email delivery, mobile builds, and runtime behavior have not been tested.');

// Run isolated privacy/storage regression checks alongside syntax smoke tests.
await import('./privacy-regression-test.mjs');
await import('./auth-registration-regression-test.mjs');

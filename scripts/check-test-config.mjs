import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync('index.html', 'utf8');
const config = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.match(html, /https:\/\/aqoaugennciniiwyduxd\.supabase\.co/, 'Phoenix Test backend must be configured');
assert.doesNotMatch(html, /ojdzrlcsmzuhtnnfbtlm|sb_publishable_X1s-4QeZ325imP38Xs1PWg_Vtvdd_hu/, 'Production backend MUST NOT be packaged');
assert.match(html, /age_13_confirmed:true/, '13+ confirmation must accompany test signup');
assert.match(html, /id="auth-username"/, 'Test signup must request a display name');
assert.match(html, /auth-age-confirm/, 'Test signup must request age confirmation');
assert.equal(html.includes('https://cash.app/'), false, 'Payment links MUST NOT ship in test');
assert.equal(html.includes('becoming_request_cashapp_payment'), false, 'Payment request RPC MUST NOT ship in test');
assert.equal(html.includes('becoming_admin_approve_cashapp_payment'), false, 'Payment approval RPC MUST NOT ship in test');
assert.ok(html.includes('function becomingScrubSyncedCache(userId)'), 'Privacy cache cleanup required');
assert.ok(html.includes('function becomingRecheckSession()'), 'Session recheck required');
assert.ok(html.includes('becomingOpenGuestHelp'), 'Guest immediate support required');
assert.equal(fs.existsSync('sw.js'), true, 'Offline shell worker must exist');
// Mobile navigation regression guard: all approved routes must remain directly discoverable.
assert.ok(html.includes('const shown=tabs;'), 'All eight primary routes must be available in mobile navigation');
for (const route of ["'home'","'spending'","'mental'","'reflect'","'growth'","'history'","'membership'","'more'"]) {
 assert.ok(html.includes(route), 'Missing navigation route '+route);
}
assert.match(html, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)!important/, 'All eight mobile routes must be visible in a two-row grid');
assert.ok(html.includes("onclick=\"nav('spending')\""), 'Spending must remain reachable from Home');
assert.match(html, /min-height:48px/, 'Touch targets must be at least 48px high');
assert.match(html, /#screen textarea\{[\s\S]*?min-height:240px!important/, 'Large accessible writing areas required');
assert.equal(html.includes('Planned prices: $6.99/month or $59.99/year'),false,'Retired monthly price must not be presented');
assert.equal(html.includes('Current Cash App payments are one-time'), false, 'Membership copy must not imply test payments are active');
assert.equal(html.includes('Optional automatic renewals are planned'), false, 'Membership copy must reflect the approved one-time annual pass proposal');
assert.match(html, /trial activation has not been verified for public launch/, 'Trial status should not be misrepresented as disabled or launch-verified');
assert.equal(pkg.overrides?.tar, '8.1.3', 'Patched tar override must remain enabled');
assert.match(html, /#screen \.token-grid,#screen \.token-grid\.anniversary-grid/, 'Keepsake grid must use collision-safe layout');
assert.match(html, /grid-template-columns:minmax\(0,1fr\);gap:16px/, 'Keepsake cards must stack on phone screens');
assert.equal(config.webDir, 'www');
assert.match(config.appName, /Test/, 'This package must be labelled Test');
for (const name of ['@capacitor/core','@capacitor/android','@capacitor/ios']) assert.equal(pkg.dependencies[name], pkg.devDependencies?.['@capacitor/cli'] ?? pkg.dependencies['@capacitor/core']);
// Guard the QA repairs; these are source checks, not browser tests.
assert.doesNotMatch(html,/display:grid!important;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/,'Mobile navigation must respect inline hidden state');
assert.match(html,/function becomingConfirmLeaveWriting\(/,'Unsaved writing navigation guard required');
assert.match(html,/const becomingMembershipMutationsEnabled=false;/,'Test trial and cancellation must remain disabled');
assert.match(html,/data-guest-inert/,'Guest support must isolate background controls');
assert.match(html,/for="becoming-backup-restore"/,'Restore picker must have a label');
assert.match(html,/for="gratitude"/,'Gratitude must have a label');
assert.ok(html.includes("['history','▤ My Days']"),'Approved My Days tab required');
assert.match(html,/#screen #letterText\{min-height:340px!important\}/,'Long-form letter editor required');
console.log('PASS: Phoenix Test backend, registration guards, and Capacitor configuration.');
console.log('NOTE: These are static checks only. Email sign-up and native device functionality remain untested.');

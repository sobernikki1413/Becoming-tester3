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
assert.equal(html.includes('Planned prices: $4.99/month or $39.99/year'),false,'Retired proposed prices must not be presented');
assert.equal(html.includes('Current Cash App payments are one-time'), false, 'Membership copy must not imply test payments are active');
assert.equal(html.includes('Optional automatic renewals are planned'), false, 'Membership copy must reflect the approved one-time annual pass proposal');
assert.match(html, /not verified for public launch/, 'Trial must not be described as production approved');
assert.match(html, /const becomingPhoenixTrialEnabled=true;/, 'Isolated test trial must be flagged explicitly');
assert.match(html, /onclick="becomingStartTrial\(\)"/, 'Phoenix Test trial control must be connected');
assert.equal(pkg.overrides?.tar, '8.1.3', 'Patched tar override must remain enabled');
assert.match(html, /#screen \.token-grid,#screen \.token-grid\.anniversary-grid/, 'Keepsake grid must use collision-safe layout');
assert.match(html, /grid-template-columns:minmax\(0,1fr\);gap:16px/, 'Keepsake cards must stack on phone screens');
assert.ok(html.includes("querySelector('.more-layout')||el('screen')).insertAdjacentHTML('afterbegin'"), 'Meet Nikki must be first in More');
assert.match(html, /<h3>Saved & Connected<\/h3>/, 'More must retain saved resources and support links');
assert.match(html, /<section class="wellness-learn-section" aria-labelledby="wellness-learn-heading">/, 'Learn & Explore must live under Wellness');
assert.match(html, /Explore Faith & Spirituality/, 'Faith & Spirituality must remain reachable from Wellness');
assert.match(html, /♡ Save to Favorites/, 'Wellness guides must offer working favorites action');
assert.match(html, /<div id="favorites" aria-live="polite">/, 'Saved resources must remain accessible from More');
assert.match(html, /function openLibrary\(type\)/, 'Explore recovery guides must open');
assert.ok(html.includes('Short readings for your own pace'), 'Explore recovery guides must have usable content');
assert.ok(html.includes('Peer community rooms and meetings are planned'), 'Unavailable community must be disclosed');
assert.doesNotMatch(html, /onclick="becomingAdminManualCheck\(\)">Check administrator access/, 'Never expose admin access probing in member-facing Membership');
assert.match(html, /becomingScholarshipAdmin\?becomingPaymentAdminPanel\(\)\+becomingAdminPanel\(\):''/, 'Admin panel must remain conditionally rendered');
assert.match(html, /supabaseClient\.rpc\('becoming_admin_summary'\)/, 'Admin role must use a server RPC authorization check');
assert.match(html, /function openOceanSounds\(\)/, 'Home must open the ocean-sounds panel');
assert.match(html, /id="ocean-sound-toggle" aria-pressed="false"/, 'Ocean sounds must be opt-in and accessible');
assert.match(html, /function stopOceanSounds\(\)/, 'Ocean sounds must have an off control');
assert.match(html, /if\(p!=='mental'\)stopOceanSounds\(\)/, 'Audio must stop when leaving Wellness');
assert.match(html, /document\.addEventListener\('visibilitychange'/, 'Ocean sounds must stop when app is hidden');
assert.match(html, /function becomingLockPrivateScreen\(\)\{stopOceanSounds\(\)/, 'Audio must stop on privacy lock');
assert.equal(config.webDir, 'www');
assert.match(config.appName, /Test/, 'This package must be labelled Test');
for (const name of ['@capacitor/core','@capacitor/android','@capacitor/ios']) assert.equal(pkg.dependencies[name], pkg.devDependencies?.['@capacitor/cli'] ?? pkg.dependencies['@capacitor/core']);
// Guard the QA repairs; these are source checks, not browser tests.
assert.doesNotMatch(html,/display:grid!important;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/,'Mobile navigation must respect inline hidden state');
assert.match(html,/function becomingConfirmLeaveWriting\(/,'Unsaved writing navigation guard required');
assert.match(html,/const becomingMembershipMutationsEnabled=false;/,'Paid membership and cancellation mutations must remain disabled');
const membershipSql=fs.readFileSync('qa/member-owned-status-rpc.sql','utf8');
assert.match(membershipSql,/security invoker/i,'Membership status RPC must run as invoker');
assert.match(membershipSql,/where m\.user_id = \(select auth\.uid\(\)\)/,'Membership status must require caller ownership');
assert.match(membershipSql,/revoke all on function public\.becoming_my_membership_status\(\) from public, anon, authenticated/,'Anonymous status calls must be blocked');
assert.match(membershipSql,/grant execute on function public\.becoming_my_membership_status\(\) to authenticated/,'Signed-in status check must be available');
assert.doesNotMatch(membershipSql,/\b(insert|update|delete)\s+(into\s+)?public\./i,'Status function must not mutate data');
assert.match(html,/rpc\('becoming_my_membership_status'\)/,'App must use protected membership status RPC');

assert.match(html,/data-guest-inert/,'Guest support must isolate background controls');
assert.match(html,/for="becoming-backup-restore"/,'Restore picker must have a label');
assert.match(html,/for="gratitude"/,'Gratitude must have a label');
assert.ok(html.includes("['history','▤ My Days']"),'Approved My Days tab required');
assert.match(html,/#screen #letterText\{min-height:340px!important\}/,'Long-form letter editor required');

// Release-candidate readable export: only the signed-in account, explicitly unencrypted.
assert.match(html,/function exportReadableData\(\)/,'Readable portable export must exist');
assert.match(html,/Download readable data copy/,'Readable export must be discoverable in More');
assert.match(html,/This download contains your personal recovery records in readable, UNENCRYPTED text/,'Warn before downloading sensitive unencrypted information');
assert.match(html,/if\(!activeUser\|\|!cloudReady\|\|becomingLocallyLocked\)/,'Private export requires a signed-in unlocked account');
assert.match(html,/format:'becoming-readable-export'/,'Readable export must use a distinct non-importable format');
assert.match(html,/sectionsWithSyncWarnings:pending/,'Readable export must disclose unsynced content');

// Approved single-price Membership preview; no misleading legacy tiers or enabled checkout.
assert.match(html,/One Premium membership, two payment choices/,'One-membership preview must be visible');
assert.ok(html.includes('<h5>Monthly Membership</h5><p class="becoming-plan-price">$6.99'),'New monthly amount must be visible');
assert.ok(html.includes('<h5>Annual Membership</h5><p class="becoming-plan-price">$59.99'),'New annual amount must be visible');
for (const oldPrice of ['$2.99','$3.99','$4.99','$19.99','$29.99','$39.99','$49.99']) assert.equal(html.includes(oldPrice),false,'Retired price in Phoenix Test UI: '+oldPrice);
assert.match(html,/\.becoming-plan-options\{display:grid;grid-template-columns:minmax\(0,1fr\)/,'Membership options must stack on narrow screens');
assert.equal(html.includes('<table class="membership-pricing"'),false,'Cramped three-column pricing table must not be rendered');
assert.equal(html.includes('previewBecomingTier('),false,'Old three-tier preview must not be callable');

assert.match(html, /id="becoming-support-contact"/, 'More must include the approved support contact');
assert.match(html, /href="mailto:nikkisober1413@gmail\.com\?subject=Becoming%20support%20request"/, 'Support link must use the owner-approved email');
assert.match(html, /This inbox is not an emergency service or monitored 24\/7/, 'Support must not be represented as an emergency service');
console.log('PASS: Phoenix Test backend, registration guards, and Capacitor configuration.');
console.log('NOTE: These are static checks only. Email sign-up and native device functionality remain untested.');

import fs from 'node:fs';
import assert from 'node:assert/strict';

const html=fs.readFileSync('index.html','utf8');

// These checks verify required registration safeguards remain present after edits.
// They are static regression checks, not a substitute for runtime auth tests.
assert.match(html,/id="auth-password" type="password" minlength="8"/,'Password entry must have minimum length');
assert.match(html,/id="auth-password-confirm" type="password" minlength="8"/,'Signup must confirm password');
assert.match(html,/confirmationField\?\.value!==password/,'Signup must compare passwords');
assert.match(html,/id="auth-age-confirm" type="checkbox" required/,'Signup must collect age attestation');
assert.match(html,/age_13_confirmed:true/,'Signup must send age confirmation to backend');
assert.match(html,/supabaseClient\.auth\.signUp\(\{email,password/,'Signup must use server auth');
assert.match(html,/becomingRequireConfirmedEmail\(result\.data\.user\)/,'Login must require verified email');
assert.match(html,/code==='over_email_send_rate_limit'\|\|code==='over_request_rate_limit'/,'Rate-limited requests must have helpful feedback');
assert.match(html,/becomingPasswordRecoveryActive/,'Password reset must require recovery flow');
assert.match(html,/id="guest-help-login-button"/,'Public Help Me Now access must remain available');
assert.match(html,/id="becoming-public-account-help"/,'Sign-in screen must provide account and deletion help without requiring login');
assert.match(html,/mailto:nikkisober1413@gmail\.com\?subject=Becoming%20account%20help/,'Public account help link must use owner-selected support address');
console.log('PASS: registration, email verification, age confirmation, rate-limit messaging, and public Help Me Now markers present.');

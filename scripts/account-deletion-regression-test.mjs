import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path, 'utf8');
const ui = read('index.html');
const functionCode = read('supabase/functions/delete-account/index.ts');
const migration = read('supabase/migrations/20261213_allow_account_deletion_preserve_anonymized_audit.sql');
const deletionPage = read('release/account-deletion-page-draft.html');

assert.match(ui, /function becomingOpenAccountDeletion\(/, 'Deletion UI must exist');
assert.match(ui, /becoming-delete-password/, 'Deletion UI must require password confirmation');
assert.match(ui, /id="becoming-delete-account-action"/, 'Delete Account needs an independent, visible account action');
assert.match(ui, /class="becoming-account-deletion"/, 'Delete Account needs its own clearly separated section');
assert.match(ui, /supabaseClient\.functions\.invoke\('delete-account'/, 'Deletion UI must call server endpoint');
assert.match(ui, /result\.data\?\.deleted!==true/, 'Deletion UI must reject unconfirmed deletion');
assert.match(ui, /becomingScrubSyncedCache\(departingAccountId\)/, 'Signout must scrub synced cache safely');
assert.match(ui, /localStorage\.removeItem\('becoming_preferences_'\+account\)/, 'Deletion must remove deleted account preferences');
assert.match(ui, /localStorage\.removeItem\(pendingStorageKey\(account\)\)/, 'Deletion must remove deleted account unsynced queue');
assert.match(ui, /localStorage\.removeItem\(becomingLockKey\(account\)\)/, 'Deletion must remove deleted account privacy lock');

assert.match(functionCode, /request\.method !== "POST"/, 'Deletion must reject non-POST methods');
assert.match(functionCode, /BECOMING_EXPECTED_SUPABASE_URL/, 'Deletion function must require explicit approved project URL');
assert.match(functionCode, /url !== expectedUrl/, 'Deletion function must reject a different Supabase project');
assert.doesNotMatch(functionCode, /url !== "https:\/\/aqoaugennciniiwyduxd\.supabase\.co"/, 'Deletion function must not be hard-coded to Phoenix Test');
assert.match(functionCode, /Authorization.*Bearer/, 'Deletion must require authenticated bearer token');
assert.match(functionCode, /auth\.auth\.getUser\(token\)/, 'Deletion must validate signed-in user');
assert.match(functionCode, /signInWithPassword/, 'Deletion must reverify password');
assert.match(functionCode, /confirmation\?\.user\?\.id !== user\.id/, 'Password verification must bind to requester');
assert.match(functionCode, /admin\.auth\.admin\.deleteUser\(user\.id, false\)/, 'Deletion must target authenticated user');
assert.match(functionCode, /if \(error\) return reply\(409/, 'Deletion errors must not claim success');

assert.match(migration, /becoming_scholarship_redeemed_consistency/, 'Scholarship consistency fix required');
assert.match(migration, /redeemed_at is not null\)/, 'Redeemed history may outlive a deleted account');
assert.match(migration, /foreign key \(reviewed_by\) references auth\.users\(id\) on delete set null/, 'Reviewer reference must anonymize');
assert.match(migration, /status='approved'.*reviewed_at is not null/, 'Approved payment audits must allow anonymized reviewer');

assert.match(deletionPage, /More → Account → Delete account/, 'Deletion instructions must identify in-app route');
assert.match(deletionPage, /Uninstalling the app alone does not delete an online account/, 'Deletion page must warn about uninstalling');
assert.match(deletionPage, /must be verified/, 'Unverified data-retention claims must remain qualified');
assert.match(deletionPage, /Request deletion if you cannot access the app/, 'Web deletion instructions must offer an outside-app request route');
assert.match(deletionPage, /mailto:nikkisober1413@gmail\\.com\\?subject=Becoming%20account%20deletion%20request/, 'External deletion-request link must use owner-approved address');
assert.match(deletionPage, /verify your authority to delete the account/, 'Support must verify requester before deleting');
assert.match(deletionPage, /Do not email passwords/, 'Delete requests must not ask for passwords or private recovery records');

console.log('PASS: account-deletion UI, server authentication, FK migration and public-page draft static checks.');
console.log('NOT CERTIFIED: live password-confirmed deletion and data erasure need independently documented acceptance evidence; device storage, backups and provider billing records remain unverified.');

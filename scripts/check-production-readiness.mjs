import fs from 'node:fs';
import assert from 'node:assert/strict';

// Static release gate. Passing is necessary, never sufficient for app-store release.
const html = fs.readFileSync('index.html','utf8');
const prod = JSON.parse(fs.readFileSync('capacitor.production.config.json','utf8'));
const billing = JSON.parse(fs.readFileSync('membership/stripe-revenuecat-phoenix.config.json','utf8'));
const adapter = fs.readFileSync('src/revenuecat-phoenix.js','utf8');
const prep = fs.readFileSync('scripts/prepare-web.mjs','utf8');
const submission = JSON.parse(fs.readFileSync('release/store-submission-verification.json','utf8'));
const problems = [];
const requireCheck = (ok, message) => { if (!ok) problems.push(message); };

requireCheck(prod.appId === 'com.moonlitharbor.becoming', 'Production Android package ID not approved.');
requireCheck(prod.appName === 'Becoming', 'Production app display name incorrect.');
requireCheck(!html.includes('aqoaugennciniiwyduxd.supabase.co'), 'Phoenix Test Supabase endpoint is still in index.html.');
requireCheck(!html.includes('sb_publishable_rVD3YYwKRIXmJPEY723_qA_nHiN3k5-'), 'Phoenix Test Supabase public key is still in index.html.');
requireCheck(!/TEST VERSION|Phoenix Test only|test preview, not a secure production app|Use fictional data only|not verified for public launch/i.test(html), 'Test-only wording remains in the public app.');
requireCheck(!/becomingPhoenixTrialEnabled=true/.test(html), 'Trial remains hard-coded to Phoenix Test.');
requireCheck(!/becomingMembershipMutationsEnabled=false/.test(html), 'Membership mutations are still disabled; release commerce has not been implemented.');
requireCheck(billing.environment === 'production' && billing.enabled === true, 'Production billing is not configured and enabled.');
requireCheck(billing.checkoutEnabled === true && billing.webhooksEnabled === true, 'Payment and webhook activation are not verified.');
requireCheck(billing.products?.every(p => p.revenueCatProductId), 'Store/RevenueCat product IDs are not configured.');
requireCheck(!billing.revenueCatTestStore?.publicSdkKey?.startsWith('test_'), 'Billing file still includes RevenueCat Test Store key.');
requireCheck(!prep.includes('Missing RevenueCat TEST Store SDK key'), 'Web preparation still requires RevenueCat Test Store.');
requireCheck(!adapter.includes('becomingRevenueCatTest'), 'Native adapter is still Phoenix Test only.');

// Submission claims require explicit evidence and owner approval, not a
// green simulator build, synthetic billing fixture or unchecked URL field.
for (const [key,label] of Object.entries({
  productionBackendAudited:'Production database security and site mapping not audited.',
  productionAccountDeletionVerified:'Production account deletion not independently verified.',
  realDeviceAndroidPassed:'Physical Android release acceptance not passed.',
  realDeviceIosPassed:'Physical iPhone release acceptance not passed.',
  nativeBillingSandboxVerified:'Native store purchases and verified entitlement cycle not passed.',
  privacyDisclosuresReviewed:'Store privacy and data-safety statements not reviewed.',
  appStoreListingApproved:'App Store submission metadata not approved.',
  googlePlayListingApproved:'Google Play submission metadata not approved.',
  ownerReleaseApproved:'Owner has not approved the release candidate.'
})) requireCheck(submission[key] === true,label);
for (const [key,label] of Object.entries({
 privacyPolicyUrl:'Public HTTPS privacy policy URL not approved.',
 accountDeletionUrl:'Public HTTPS account deletion URL not approved.',
 supportUrl:'Public HTTPS support URL not approved.'
})) {
 let valid=false;
 try {const url=new URL(submission[key]);valid=url.protocol==='https:' && Boolean(url.hostname) && !url.username && !url.password && !url.hash && !/^(localhost|127\\.|10\\.|192\\.168\\.)/i.test(url.hostname);}
 catch {/* Missing or invalid URL fails closed. */}
 requireCheck(valid,label);
}

if (problems.length) {
  console.error('BLOCKED: Becoming public release is NOT ready. Unresolved items:');
  problems.forEach((p,i) => console.error(`  ${i+1}. ${p}`));
  console.error('No signing or public store submission is authorized by these checks.');
  process.exitCode = 1;
} else {
  console.log('PASS: Basic static production gates passed. Additional server, payment, real-device, privacy and store tests are STILL required.');
}

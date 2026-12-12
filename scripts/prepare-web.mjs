import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['scripts/check-test-config.mjs'], {stdio:'inherit'});
const out='www';
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync('index.html',path.join(out,'index.html'));
// The offline public shell is part of the test web bundle, not a member-data cache.
fs.copyFileSync('sw.js',path.join(out,'sw.js'));
const billing=JSON.parse(fs.readFileSync('membership/stripe-revenuecat-phoenix.config.json','utf8'));
const testKey=billing.revenueCatTestStore?.publicSdkKey;
if(!/^test_[A-Za-z0-9]+$/.test(testKey||'')) throw Error('Missing RevenueCat TEST Store SDK key');
if(billing.enabled||billing.checkoutEnabled||billing.webhooksEnabled||billing.revenueCatTestStore.sdkIntegrationEnabled||billing.revenueCatTestStore.purchasesEnabled)throw Error('Phoenix payments must remain disabled');
await build({entryPoints:['src/revenuecat-phoenix.js'],bundle:true,platform:'browser',format:'iife',target:'es2020',outfile:path.join(out,'revenuecat-phoenix.js'),define:{__BECOMING_REVENUECAT_TEST_KEY__:JSON.stringify(testKey)}});

if(fs.existsSync('assets')) fs.cpSync('assets',path.join(out,'assets'),{recursive:true,force:true});
console.log('Prepared local Phoenix Test web assets in www/.');
console.log('This does not create native projects, deploy the website, or test email confirmation.');

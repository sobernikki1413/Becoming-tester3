import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

// Public bundles must never be generated through the Phoenix Test bundler.
execFileSync(process.execPath, ['scripts/check-production-readiness.mjs'], { stdio: 'inherit' });

// A fully implemented, reviewed production bundler is required. In particular,
// the production bundle must not reuse the RevenueCat Test Store SDK adapter,
// the Phoenix Supabase client, or the preview-only trial and payment controls.
// Until that integration is written and independently tested, fail closed.
const path = 'scripts/build-verified-production-web.mjs';
if (!fs.existsSync(path)) {
  console.error('BLOCKED: A verified production web builder has not been implemented. No signed public app can be built.');
  process.exit(1);
}
execFileSync(process.execPath, [path], { stdio: 'inherit' });
if (!fs.existsSync('www/index.html')) {
  throw Error('Production web builder did not produce the required app shell.');
}
console.log('Production web builder finished; continue with independent release validations.');

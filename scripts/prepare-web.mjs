import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['scripts/check-test-config.mjs'], {stdio:'inherit'});
const out='www';
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync('index.html',path.join(out,'index.html'));
// The offline public shell is part of the test web bundle, not a member-data cache.
fs.copyFileSync('sw.js',path.join(out,'sw.js'));
if(fs.existsSync('assets')) fs.cpSync('assets',path.join(out,'assets'),{recursive:true,force:true});
console.log('Prepared local Phoenix Test web assets in www/.');
console.log('This does not create native projects, deploy the website, or test email confirmation.');

import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
const sql=fs.readFileSync('prayers/member-prayer-server-setup.sql','utf8');
const free=[3,5,7,11,40];
const freeSource=html.match(/window\.becomingFreePrayerTexts=Object\.freeze\((\{[^;]+\})\)/);
assert(freeSource,'Five free prayer bodies must be bundled for guest use');
const prayers=JSON.parse(freeSource[1]);
assert.deepEqual(Object.keys(prayers).map(Number).sort((a,b)=>a-b),free);
for(const [id,body] of Object.entries(prayers)){
 assert.ok(body.startsWith('Higher Power,')&&body.endsWith('Amen.'),'Free prayer '+id+' must have complete body');
 assert.ok(body.length>150,'Free prayer '+id+' should not be a placeholder');
 assert.match(html,new RegExp('becomingShowGuestPrayer\\('+id+'\\)'),'Guest button missing');
}
assert.match(html,/async function becomingReadMemberPrayer\(number\)/);
assert.match(html,/supabaseClient\.rpc\('becoming_read_member_prayer',\{prayer_number:n\}\)/);
assert.match(html,/activeUser\?\.id!==uid\|\|cloudEpoch!==epoch\|\|becomingLocallyLocked/);
assert.match(html,/out\.textContent=data/,'Use textContent, not innerHTML, for untrusted server responses');
assert.doesNotMatch(html,/window\.becomingReplacementPrayers|replacement-prayers\.js/,'Full paid prayer manuscript must not be shipped');
assert.match(html,/const becomingMembershipMutationsEnabled=false/,'Test payment mutations must remain disabled');
assert.match(sql,/security invoker/);
assert.match(sql,/enable row level security/);
assert.match(sql,/becoming_has_premium_access\(\)/);
assert.match(sql,/revoke all on function public\.becoming_read_member_prayer\(integer\) from public, anon, authenticated/);
assert.match(sql,/grant execute on function public\.becoming_read_member_prayer\(integer\) to authenticated/);
for(const id of free)assert.match(sql,new RegExp('not in \\(3,5,7,11,40\\)'));
assert.equal(fs.existsSync('prayers/replacement-prayers.js'),false,'Do not retain paid bodies at branch head');
console.log('PASS: Guest free prayers, member RPC fail-closed client and server access-control scaffolding validated.');
console.log('Database migration, actual entitlements and iPhone/Android runtime require separately authorized tests.');

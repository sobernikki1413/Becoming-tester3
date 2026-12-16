// Live, non-destructive Phoenix Test Edge Function probe.
// No JWT, password, API key, account creation, or deletion is used.
import assert from 'node:assert/strict';

const endpoint='https://aqoaugennciniiwyduxd.supabase.co/functions/v1/delete-account';
const timeout=AbortSignal.timeout(15000);

async function probe(label, options) {
 const res=await fetch(endpoint,{...options,redirect:'manual',signal:AbortSignal.timeout(15000)});
 const body=await res.text();
 console.log(label+': HTTP '+res.status);
 assert.ok(![200,201,202].includes(res.status), label+': deletion endpoint must not return success without authentication');
 assert.ok([400,401,403,405].includes(res.status), label+': unexpected response status '+res.status);
 assert.ok(!/"deleted"\s*:\s*true/i.test(body), label+': anonymous request must never report deletion');
 return res;
}
await probe('Unauthenticated POST', {
 method:'POST',
 headers:{'Content-Type':'application/json'},
 body:JSON.stringify({password:'synthetic-password'})
});
await probe('Unauthenticated GET', {method:'GET'});
console.log('PASS: Deployed Phoenix Test function rejected unauthenticated live requests. No accounts or records were accessed.');

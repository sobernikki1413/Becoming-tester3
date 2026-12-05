# Becoming prayer reader — fictional-account end-to-end QA

**Status:** Awaiting supported Auth test-account creation and login. Do not count simulated RLS tests as completed sign-in tests.

## Environment
- Project: Becoming Phoenix Test (Supabase ref `aqoaugennciniiwyduxd`).
- GitHub branch: `mobile-phoenix-test-20261203` only.
- No paid purchases, no changes to live/main, no access to genuine members.
- Protected prayer storage: 49 replacement texts. Free prayers: #3, #5, #7, #11 and #40.
- Create test accounts only with addresses owned by the tester, a test-only password, and Supabase's supported Auth signup/admin interface. Never directly insert into `auth.users`.
- Mark fictional accounts so they can be identified for approved cleanup. Never reuse real member addresses.

## Checks after supported test account setup
| Account condition | How to test | Expected |
|---|---|---|
| Signed-out visitor | Open Help Me Now, choose prayer #3 | Free prayer visible with no signup |
| Signed-out visitor | Attempt premium prayer without session | No premium text |
| Fictional free account | Sign in, open Prayers, choose #6 | No premium text |
| Fictional 3-day trial | Start trial via supported test-only method, open #6 | Full protected prayer visible |
| Fictional premium account | Set up membership via controlled, authorized test method, open #6 | Full protected prayer visible |
| Fictional scholarship | Assign scholarship through supported nonpayment test method, open #6 | Full protected prayer visible |
| Expired entitlement | Advance expiry in fictional account only, open #6 | Access denied |
| Switching accounts | Start opening #6, sign out or change account | Old-account response never appears |
| Guest or member | Open free prayer #40 | Always free |
| Browser refresh | Load paid prayer again with active member | Fresh server authorization |
| Mobile sized screen | Open and scroll long prayers | Comfortable reading without clipped text |

## Database checks completed without touching member records
- Authenticated role with no identity: premium eligibility false, zero protected texts visible.
- Authenticated role with a fictional UUID and no membership: premium eligibility false, zero protected texts visible.
- Membership date logic: seven fictional scenarios pass.
- Imported collection: 49 unique protected prayers, none of five free IDs.
- Supabase permissions: anonymous RPC access denied; signed-in users have read-only table privilege gated by RLS.

## Important limitations
- Supabase connector currently exposes SQL and administration but no supported Auth signup/admin-create-user action; do not insert directly into Auth's database tables.
- Creating an actual test account requires a supported Auth UI/API and a deliverable test email under tester control.
- Membership acceptance tests have not yet been executed with authenticated test accounts.
- The replacement prayers are newly written drafts, not the previously approved originals; final wording review remains outstanding.

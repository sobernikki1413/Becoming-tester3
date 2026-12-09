# Becoming prayer reader — fictional-account end-to-end QA

**Status:** Awaiting supported Auth test-account creation and login. Do not count simulated RLS tests as completed sign-in tests.

## Environment
- Project: Becoming Phoenix Test (Supabase ref `aqoaugennciniiwyduxd`).
- GitHub branch: `mobile-phoenix-test-20261203` only.
- No paid purchases, no changes to live/main, no access to genuine members.
- Protected prayer storage: all 49 ORIGINAL approved texts from uploaded Becoming-Original-54-Prayers.md, verified exact against the manuscript on December 7, 2026. Free ORIGINAL prayers: #3, #5, #7, #11 and #40, all verified exact in the test-branch app. Prayer #12 corrected ending verified.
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
- Original approved collection restored: all 49 protected texts independently matched source word-for-word (formatting asterisks excluded); the five free texts also matched exactly.
- #12 corrected ending preserved: “May I never confuse being alone in a moment with being unworthy of love.”
- Protected paid text remains absent from public GitHub branch head and bundled app HTML.
- Supabase permissions: anonymous RPC access denied; signed-in users have read-only table privilege gated by RLS.

## Important limitations
- Supabase connector currently exposes SQL and administration but no supported Auth signup/admin-create-user action; do not insert directly into Auth's database tables.
- Creating an actual test account requires a supported Auth UI/API and a deliverable test email under tester control.
- Membership acceptance tests have not yet been executed with authenticated test accounts.
- The uploaded original approved manuscript is the authoritative wording source. Never replace these with earlier drafts. Do not publish the 49 protected texts in public GitHub or web bundles.
- Real authenticated eligible member positive access and mobile end-to-end reading remain UNVERIFIED; do not deploy live until these are tested.

## Three-day trial validation — 2026-12-09
- Test branch UI has an explicit Phoenix-only trial gate and a working button wired to `becoming_start_trial`; payment mutation gate remains disabled.
- Live Supabase Phoenix Test metadata confirms `becoming_start_trial()` is installed, EXECUTE permitted for authenticated role, and denied for anonymous role.
- Live SQL test attempted the trial with no signed-in user under an authenticated role inside a read-only transaction. Server rejected it with `P0001: Sign in to start a trial`. No membership was created.
- Existing own-user membership RLS and read-only membership-status RPC confirmed.
- GitHub Actions push workflow run `48305826252` was **pending**, not passed, when checked. No job results were available.
- No actual authenticated fictional account was created; **positive activation, expiration, and protected-prayer read remain unverified**. Supabase connector has no supported Auth user-creation action, and manual modification of `auth.users` is prohibited.
- Do not label this feature fully tested or deploy the test branch to production until real-account end-to-end checks and review are complete.

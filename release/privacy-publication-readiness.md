# Becoming — Privacy and deletion publication readiness

Status: internal draft only. Updated 2026-12-16. Phoenix Test branch; nothing published or deployed.

## What source review establishes
- A privacy-policy draft exists at `release/privacy-policy-draft.md`. It is explicitly not approved for public publication.
- An account-deletion webpage draft exists at `release/account-deletion-page-draft.html`; it describes the signed-in app path **More → Account → Delete account**, password confirmation, and warns that uninstalling alone does not delete an online account. Its support contact is now specified, and the external email-request path is drafted but not yet operationally verified.
- `qa/PHOENIX-ACCOUNT-DELETION-FINAL-AUDIT-20261216.md` reports Phoenix Test metadata verification and a deployed deletion Edge Function, but **not** a confirmed end-to-end deletion of a disposable signed-in account. A different static test file prints a claim of a successful live deletion without supporting evidence in this audit. Treat the live end-to-end result as **not independently verified** until the test record is reconciled. Production behavior is not established.
- `scripts/privacy-regression-test.mjs` checks local cache and authentication safeguards using synthetic fixtures, not actual privacy/data-retention behavior on devices or production.
- `release/STORE-SUBMISSION-HANDOFF-20261216.md` lists publicly accessible HTTPS privacy-policy and account-deletion pages as submission requirements.

## Blocking before publication — verification work
1. Confirm the public-facing operator / developer identity. The owner chose **nikkisober1413@gmail.com** for public support, privacy, and deletion requests. Confirm inbox control, monitoring, and request-handling workflow before publication; do not invent company registration or legal name.
2. Confirm exact production data collection and processing, including signed-in account identifiers, private recovery records, device/local data, analytics if any, and payment SDK data once enabled; match Google Play Data safety and Apple privacy disclosures.
3. Verify production third-party processors, access controls, backups, retention periods, and legal exceptions. Do not promise absolute deletion or zero third-party sharing without evidence.
4. Finish end-to-end deletion test **only with a disposable verified-email Phoenix Test account**, ensure one account's data are deleted while another's survive, and confirm what persists in financial audit and third-party services. Do not delete established tester accounts.
5. Provide a workable public outside-the-app deletion request option and verify how support will authenticate requests, respond, and resolve them; the web draft now describes an email-request alternative, but authenticated fulfillment and support response procedures are not verified.
6. Verify live HTTPS URLs, mobile app navigation to policies, site accessibility, and date/version before obtaining owner sign-off. **Do not merge, publish, or submit this draft automatically.**

## Owner decisions still needed (not required to continue safe development)
- Support contact selected: **nikkisober1413@gmail.com**; operational verification still pending.
- Whether public developer labeling and policy operator name may use Moonlit Harbor Studios before formal business registration, subject to the store's identity requirements.

No live website changes, legal filings, account purchases, taxes, or payment activation are authorized by this readiness document.

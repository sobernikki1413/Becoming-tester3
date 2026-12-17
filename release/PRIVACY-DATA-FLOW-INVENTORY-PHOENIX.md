# Becoming — privacy data-flow inventory (source review, not a published declaration)

Date: 2026-12-16. Scope: Phoenix Test branch **only**. Prepared from source inspection; no real member data queried, no production server or device traffic captured.

| Area | Source evidence | Privacy disclosure / verification required |
|---|---|---|
| Sign-up, identity and account | `index.html` embeds the Phoenix Supabase project URL and loads Supabase JS from jsDelivr; signup requires email, password, display name and 13+ confirmation. | Verify whether IP addresses, authentication logs, device/browser details and email-delivery metadata are collected by hosting/auth processors; validate exact data safety classifications. |
| Personal recovery entries | `index.html` uses localStorage and cloud account records for check-ins, reflections, goals, spending recovery and other personal tools. | Audit per-feature fields, sensitive user-generated content, sync, storage controls and cross-device erasure. Don't assume private content is purely device-local. |
| App shell and remote images | `sw.js` restricts cache to the same-origin public shell and approved static assets. `index.html` also contains external Unsplash image URLs and a jsDelivr script URL. | Inspect runtime network behavior: third-party asset fetches may expose IP address, browser headers and request metadata. Confirm whether images load before sign-in and disclose providers appropriately. |
| Membership | `membership/stripe-revenuecat-phoenix.config.json` lists one monthly and one annual product with checkout/webhooks disabled; `src/revenuecat-phoenix.js` configures a native Test Store SDK for authenticated account identity and read-only offering inspection where available. | No claim that payment processing or SDK collection is absent from the final native product. Audit final store SDKs, transaction IDs and processor policies after integration. |
| Deletion | `supabase/functions/delete-account/index.ts` and `index.html` implement password-confirmed deletion and local cache cleanup after server confirmation. | Complete a documented end-to-end disposable account test; inspect retained backup, logs, provider identifiers, external files, other-device copies and financial records. |
| Analytics / tracking | No obvious gtag, Mixpanel, Sentry, Amplitude, Segment or Facebook Pixel marker was found in the reviewed `index.html` source. | This is **not proof** that analytics, crash reporting, infrastructure logs or native SDK telemetry are absent. Inspect final binaries and network activity. |

## Findings to carry into store disclosures

- The application includes sensitive, user-authored recovery and spending information; do not mark the product as collecting only generic profile data.
- The app has remote service and third-party asset dependencies in test source; audit them before making any 'no data shared' statement.
- Account deletion, support via `nikkisober1413@gmail.com`, and an outside-the-app email request route are **drafted**. Request handling and retention still need verification.
- Never publish this inventory as a complete public privacy policy. Do not submit Google Play Data safety or Apple App Privacy answers solely from these source checks.
- Keep test-only and production differences explicit; the production build process is intentionally fail-closed until verified.

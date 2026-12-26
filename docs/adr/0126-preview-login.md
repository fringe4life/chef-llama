# Preview login

- Status: Accepted
- Date: 2026-12-08
- Topic: [docs/previews.md#preview-login](../previews.md#preview-login)

## Decision

- Agents and QA sign in on each `pr-{n}` stage as a **seeded fixture cook**, through the real `/sign-in` page, with a **fixed email OTP** that only works on previews (Better Auth `emailOTP` `generateOTP` hook).
- **Fallback:** a session cookie minted in CI — seed a session row in that preview's `AUTH_DB`, give the bot a host-scoped cookie for Playwright `storageState`. Better Auth `testUtils()` runs only in a CI-side factory, never in a deployed Worker.
- Guardrails:
  - The fixed code is returned only when the build flag `APP_ENV=preview`, the preview-only OTP secret (Infisical), and the fixture email all match.
  - Each PR gets its own `AUTH_DB`; prod bindings are never attached; no fixture user in prod.
  - CI fails if the preview-OTP code appears in the production bundle.
  - `disableSignUp` on previews.
  - Host-only cookies, never `crossSubDomainCookies`.
  - `baseURL` and `trustedOrigins` are set to the exact stage origin (`https://pr-{n}.preview.chefllama.nz`). No wildcard, and never `advanced.disableOriginCheck`.
  - OAuth is **off** on previews. Cloudflare Access stays in front of `*.preview.chefllama.nz`; the bot uses one Access **service token per consumer class** (CI, Critiquito, Grok bots).
  - The OTP secret is rotated on the same cadence as the Access token. The fixture is re-seeded on every preview deploy, with a diet and allergy profile so Generate works.
  - The OTP and session cookies never go in PR comments or logs.
  - Preview sessions never share the production `BETTER_AUTH_SECRET`.
- **Rejected:** magic link, anonymous plugin, admin impersonation, API key/bearer, Agent Auth, and a preview-only login endpoint.

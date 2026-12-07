# Branch previews

> Topic file (docs-restructure spike, 16 Nov 2026 NZDT). This file is the only place these decisions live. **Decided** is settled; **Open** is not.

## Decided
- Mechanism: **Alchemy per-PR stages** `pr-{n}`, each with an isolated copy of every resource: Worker, both D1s, DO namespaces including the pool DO, and KV. Production bindings are never attached.
- **Not Version URLs**: they don't isolate data, and they are not generated for Workers that implement a DO. Workers Previews are not the primary path either.
- Gate: early CI (typecheck incl. `svelte-check --tsgo`, lint, tests, build, bundlewatch) must pass before a preview deploys.
- Hostname: a Workers **Custom Domain** `pr-{n}.preview.chefllama.nz`, with one Access app on `*.preview.chefllama.nz`. Production and preview `workers.dev` stay off. Never `*.workers.dev`. No ACM purchase. Confirm the exact registered domain spelling in the Cloudflare dashboard before wiring anything (see [ops.md](./ops.md#open)).
- Agents use one Access **service token per consumer class** (CI, Critiquito, Grok bots), Service Auth on preview hosts only, valid **8760 h**. The Expiring Access Service Token notification goes to chefllamanz@gmail.com.
- **At most 3 concurrent live previews.** A 4th is queued, not skipped or evicted. A synchronize on a PR that already holds a slot redeploys in place and does not take a second slot.
- PR close (main cleanup): safety check `STAGE != prod`, then `alchemy destroy --stage pr-{n}`, then delete `pr-{n}/` media (frees a queue slot). Safety net: a fortnightly sweep (cron `0 16 1,15 * *` + `workflow_dispatch`), with failures deduped into one issue labelled `preview-sweep-failure` (needs `issues: write`).
- Media go to a private R2 bucket on a separate account with a bucket-scoped token. Presigned GET links (TTL **7 days**, the R2 maximum) and the gated preview URL go in **one sticky PR comment**, updated in place on each run (re-run refreshes expired links). R2 lifecycle backstop: **30 days** after object creation.

### Not adding
- Previews get torn down more often than the fortnightly sweep because of the **3-slot cap**, not cost (cost is negligible). The 7-day idle check is optional. **Do not add a `preview:live` label or an idle check yet.**

### Preview login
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

### Workers AI on previews
- Previews call **real Workers AI** for now (~8 neurons per generate is acceptable). A stub or credit-limited QA token is a v2 question.

### `APP_ENV`
- `APP_ENV = dev | preview | prod` via SvelteKit 3 `defineEnvVars` (`$app/env/private`), set at **build** time. Do not overload `NODE_ENV`. `$env/*` and `$app/environment` are deprecated in Kit 3. Bindings come only from `platform.env`. Preview login's OTP guardrail requires `APP_ENV=preview` (see above).


## Open

### Proposed (not yet ruled on)
- Scope classification: `classify-preview-scope.mjs` path heuristic, overridable by labels `preview:ui` / `preview:backend` / `preview:both` / `preview:skip`.
- Media: screenshots at 390×844, 768×1024 and 1280×720, plus one short primary-flow clip when interaction matters.
- `Cloudflare.state()` as the CI state store. Workers Builds unused. (Alchemy is pinned to an exact version picked when coding starts, like every dependency; see [ci.md](./ci.md#dependencies).)

### Other open items
- Human IdP Allow policy on the Access app, or agents-only?
- Rotation owner for the Infisical-held preview secrets and service tokens, and how bots get them. Access modelled in the dashboard vs Alchemy. Inactive-token cleanup.
- 7-day idle teardown (parked, see above).
- Viewport matrix and duration caps 20 s / 45 s / 120 s. Classifier rules. State store. Queue timeout.
- Lighthouse budgets: gate or inform? Video bucket account and jurisdiction. WebSocket DOs → hostname-level Access.
- Access (Zero Trust) and the Custom Domains go on Coinnich's main Cloudflare account, after the dashboard spelling check.

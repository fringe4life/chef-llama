# Secrets and environment variables

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/security.md#secrets-and-environment-variables](../security.md#secrets-and-environment-variables)

## Decision

- **Infisical** holds every secret value. US instance `https://app.infisical.com`,
  project `Chef Llama`, `projectId` `7c9492d4-b6bb-42b9-a883-b506dbf82133`.
  Settled Infisical environments: `dev`, `staging`, `prod`.
- **Varlock** is the only schema, loader, and validator: `.env.schema` plus
  `@varlock/infisical-plugin`. App code reads the typed `ENV` object from
  `varlock/env`. Do not use SvelteKit `$env/*`, `$app/env/*`, or `src/env.ts`
  (`defineEnvVars`). There is no `.env.schema` vs `src/env.ts` drift check.
- Local loads use Infisical Universal Auth (`INFISICAL_CLIENT_ID` /
  `INFISICAL_CLIENT_SECRET`). GitHub Actions deploy jobs use Infisical OIDC
  (`id-token: write`) and `INFISICAL_IDENTITY_ID`. Lint, type-check, and unit
  tests have no Infisical secrets ([ADR 0036](./0036-jobs-and-secrets.md)).
  When credentials are absent, Varlock still validates `.env.schema` offline.
- Vite uses `varlockSvelteKitCloudflarePlugin` from
  `@varlock/cloudflare-integration/sveltekit` (`@varlock/vite-integration`
  `>= 1.5.6`). Alchemy's SvelteKit adapter is not `@sveltejs/adapter-cloudflare`,
  so the build also injects the Cloudflare SSR loader
  (`CLOUDFLARE_SSR_ENTRY_CODE`) that reads `__VARLOCK_ENV` from
  `cloudflare:workers`.
- Alchemy `Cloudflare.Website.SvelteKit` (no `@sveltejs/adapter-cloudflare`, no
  Wrangler) binds Varlock's resolved `__VARLOCK_ENV` payload as
  `Config.Redacted` Worker secrets. Payloads over 5120 bytes use
  `__VARLOCK_ENV_CHUNKS` plus `__VARLOCK_ENV_N`. Never D1 plaintext for BYO
  keys (v2, `BYO_WRAP_KEY`).
- `APP_ENV` `dev` maps to Infisical `dev`. `APP_ENV` `prod` maps to Infisical
  `prod`. The Infisical slug for `APP_ENV=preview` stays open
  ([issue 127](https://github.com/fringe4life/chef-llama/issues/127)).

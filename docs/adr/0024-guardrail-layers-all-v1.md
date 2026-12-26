# Guardrail layers (all v1)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#guardrail-layers-all-v1](../caching.md#guardrail-layers-all-v1)

## Decision

1. Default-deny hook.
2. `publicCache` helper.
3. `routes.manifest.ts` + the Playwright route-contract test against the PR preview deploy (see [tests.md](../tests.md#playwright)).
4. Local ESLint rules `chef/no-raw-cache-headers`, `chef/public-route-purity`, `chef/public-csr-false` (see [lint.md](../lint.md)).
5. Synthetic check `scripts/synthetic-check.mjs`: in CI in v1; post-deploy and on a schedule in v1.1 (see [tests.md](../tests.md)).
- bundlewatch: public pages 0 JS; `/pantry` about 43 KB brotli; CSS budget set by measurement. Third-party ads on public routes are **not** decided — see [ads.md](../ads.md).

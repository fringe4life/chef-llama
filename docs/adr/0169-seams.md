# Seams

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/tests.md#seams](../tests.md#seams)

## Decision

| Zone | Adapter / tests |
|---|---|
| Auth / session | Better Auth **`AUTH_DB`** fixtures (opaque D1 sessions). Playwright via the seeded fixture cook: preview-only OTP through `/sign-in`, or a CI-minted host-scoped cookie. Vitest against `getSession`, **never** on public cached routes. |
| Cache | `publicCache` helper + default-deny hook, checked by the Playwright route contract. |
| Route manifest | `routes.manifest.ts`: fail if a route is missing or stale. |
| Synthetic check | `scripts/synthetic-check.mjs` |
| Recipe schema | Valibot goldens: `plain` / `swap` / `kcal_over`. |
| Chips, checkout detect | Vitest in-process I/O; a failed detect creates **no** Checkout Session. |
| Queries | Miniflare D1. |
| Credit DO | Miniflare SQLite DO: hold → settle, and release on a decode failure. |
| Cook AI | A plain port around `env.AI.run` with a fixture adapter (scripted JSON, decode failure, abort). No `@effect/ai` / `LanguageModel`. |
- Schema goldens: tiny JSON, no Vitest recipe snapshots.

# Errors

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/product.md#errors](../product.md#errors)

## Decision

- `error()` + root `+error.svelte` + `(app)/+error.svelte`. `<svelte:boundary>` around Generate. Effect `catchTag` → `error(status, safeMessage)`.

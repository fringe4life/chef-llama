# `APP_ENV`

- Status: Accepted
- Date: 2026-12-08
- Topic: [docs/previews.md#app_env](../previews.md#app_env)

## Decision

- `APP_ENV = dev | preview | prod` via SvelteKit 3 `defineEnvVars` (`$app/env/private`), set at **build** time. Do not overload `NODE_ENV`. `$env/*` and `$app/environment` are deprecated in Kit 3. Bindings come only from `platform.env`. Preview login's OTP guardrail requires `APP_ENV=preview` (see above).

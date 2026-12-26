# `APP_ENV`

- Status: Accepted
- Date: 2026-12-08, 2026-12-26
- Topic: [docs/previews.md#app_env](../previews.md#app_env)

## Decision

- `APP_ENV = dev | preview | prod` lives in Varlock `.env.schema` and is read
  from typed `ENV.APP_ENV` (`varlock/env`). Do not overload `NODE_ENV`.
- Do not use SvelteKit `$env/*`, `$app/env/*`, or `src/env.ts` (`defineEnvVars`).
- Runtime Worker values come from the Alchemy `__VARLOCK_ENV` secret binding
  (see [ADR 0154](./0154-secrets-and-environment-variables.md)).
- Preview login's OTP guardrail requires `APP_ENV=preview`.

# Raw `fetch` banned

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#raw-fetch-banned](../lint.md#raw-fetch-banned)

## Decision

- `chef/no-raw-fetch` (`error`), with scope analysis. Bans a free `fetch`, `globalThis`/`window`/`self`/`global.fetch`, and `import { fetch }` from any module.
- Allowed:
  - `fetch` from `load`/`event`/`handle`/action/`+server`/remote params
  - service bindings `env.X.fetch`
  - the one sanctioned module `src/lib/server/http.ts`, for event-less code: cron, queue, DOs, Stripe webhook-out, Effect `HttpClient` wrappers
  - tests / mocks / e2e / Playwright

# Effect

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#effect](../lint.md#effect)

## Decision

- Effect is **server-only**, and its main use is **typed error handling** (tagged errors mapped to HTTP status at the edge). No Effect in client code: `no-restricted-imports` bans `effect` and `effect/*` in the client/public/universal file set listed under Imports above.
- `chef/no-effect-run-outside-edges` bans `Effect.run*` except at these edges:
  - `src/hooks.server.ts`
  - remote functions `**/*.remote.ts`
  - `+page.server.ts` / `+layout.server.ts` (load and form actions)
  - `+server.ts` endpoints
  - the Jobs Worker queue consumer and cron handler
  - Durable Object classes (RPC methods)
  - `alchemy.run.ts`
  - `scripts/**`
- Official `@effect/no-import-from-barrel-package`. Skip dprint.
- Unofficial Effect lint packs are not adopted.

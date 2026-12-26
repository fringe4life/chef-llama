# TypeScript, console, imports

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#typescript-console-imports](../lint.md#typescript-console-imports)

## Decision

- `@typescript-eslint/no-explicit-any`, `no-non-null-assertion` (enabled explicitly) and `ban-ts-comment`, all `error`.
- `no-console` (the logging design; full write-up in [ops.md § Logging](../ops.md#logging)):
  - `error` everywhere: app, **`hooks.server.ts`**, tests, Playwright, `alchemy.run.ts`.
  - Off only in **`*.hazardous.ts` / `*.hazardous.svelte` / `*.hazardous.svelte.ts`** (the `$effect` hatch names CI flags; deliberately not `*.hazardous.*`, which would include `.js`/`.md`) and `scripts/*.mjs` (the synthetic check, CI stdout).
  - The sanctioned logger is `src/lib/server/log.hazardous.ts`. New logging modules get the hazardous CI label.
  - Backed by:
    - `@eslint-community/eslint-comments/no-restricted-disable` for `no-console` / `no-restricted-properties`;
    - `no-restricted-properties` (`globalThis.console`, `self.console`, `Logger.layer`, `Logger.consoleJson`/`consoleStructured`/`consoleLogFmt`/`consolePretty`/`withConsole*`);
    - `no-restricted-imports` for Effect `Console`.
  - Box test: `tests/no-console-hazardous.test.mjs` against the real example config, 42/42 (including the import-scope cases).
- Imports: Fallow `boundary-violation` (error) owns the `#lib/server` boundaries. ESLint `no-restricted-imports` is a belt: Node-only built-ins everywhere, and `#lib/server` / `$lib/server` (a regex, because a leading `#` is a comment in `group` globs) **only in client/public/universal files** (`src/routes/**/*.svelte`, `+page.ts`, `+layout.ts`, `src/lib/**` minus `src/lib/server/**`, `src/params`, `src/hooks.ts`, `hooks.client.ts`). Server files can import `#lib/server/log.hazardous` (scoped 16 Nov 2026). Built-ins: (`node:fs`, `child_process`, `worker_threads`, `net`, …). `node:path` / `node:crypto` / `node:buffer` are still open.

# Test runner

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/tests.md#test-runner](../tests.md#test-runner)

## Decision

- **Vitest for everything** (unit, integration, Miniflare / Cloudflare Workers pool). The `package.json` script is `"test": "vitest run"`. Hooks and CI call **`bun run test`**, never bare `bun test` (that starts Bun's own runner). Affected-file runs use `vitest run --changed`, not `bun test --changed`.

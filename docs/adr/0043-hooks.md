# Hooks

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/ci.md#hooks](../ci.md#hooks)
- Issue pointers: #128

## Decision

- Git hooks: husky + lint-staged. While the codebase is small, `pre-commit`
  runs lint-staged `eslint --fix --cache` on staged files, then
  `bun dedupe --check`, `bun run test` (Vitest; never bare `bun test`) and
  `svelte-check --tsgo` (`svelte-check` stays on pre-commit). `pre-push` runs
  the **same** `bun audit --audit-level=high` as CI (full audit, no `--prod`;
  justification in [lint.md](../lint.md#pre-commit-husky--lint-staged)).
  Thresholds can move unit tests later, not `svelte-check`.
- Commit identity: [ADR 0211](./0211-commit-identity-and-husky-hooks.md).
  `.husky/prepare-commit-msg` writes the single trailer;
  `.husky/commit-msg` rejects Proton Mail domains and checks that trailer.
  `checks/identity` remains the CI gate. Hooks can be skipped, so they do
  not replace the jobs above.
- Cursor agent hooks (`.cursor/hooks.json`): [cursor-hooks.md](../cursor-hooks.md).
- Neither replaces CI. Today's merge blockers are the
  [required checks](./0035-required-checks-today.md); the jobs in this file
  are the planned Actions gate (full ESLint, Fallow, `svelte-check --tsgo`,
  unit tests, Playwright on the preview, `bun audit --audit-level=high`, and
  `bun dedupe --check`).

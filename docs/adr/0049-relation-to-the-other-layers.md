# Relation to the other layers

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/cursor-hooks.md#relation-to-the-other-layers](../cursor-hooks.md#relation-to-the-other-layers)

## Decision

| Layer | When | Scope | Can be skipped? |
|---|---|---|---|
| Cursor hooks | during an agent session | edited/changed files + Fallow new-only | yes (non-Cursor tools, hook failure fails open unless `failClosed`) |
| husky + lint-staged | `git commit` / `git push` | staged ESLint, plus (while small) `bun dedupe --check`, `bun run test`, `svelte-check --tsgo` on pre-commit; `bun audit --audit-level=high` on pre-push (same command as CI) | yes (`--no-verify`, which the shell guard denies for agents) |
| CI | every PR | whole project | no: required checks |

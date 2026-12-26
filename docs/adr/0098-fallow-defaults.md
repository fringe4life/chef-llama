# Fallow defaults

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/lint.md#fallow-defaults](../lint.md#fallow-defaults)

## Decision

- Leave the defaults on. `fallow audit` (new-only) is the PR gate. Don't rely on `css-token-drift` for StyleX (unverified). Don't add `import/no-cycle`.
- Config is [`.fallowrc.jsonc`](../../.fallowrc.jsonc). Type-aware analysis is on (`fallow` and `fallow-type-aware` at the same exact version) with `require: best-effort`, because Svelte virtual modules can leave a type-aware pass incomplete.

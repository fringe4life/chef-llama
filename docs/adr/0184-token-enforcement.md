# Token enforcement

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#token-enforcement](../theme.md#token-enforcement)

## Decision

- Stay on ESLint 10, not Oxlint (Oxlint JS plugins are alpha and don't run on `.svelte`). `@stylexjs/eslint-plugin` **0.19.2 exports only `rules`**: there is no `configs.recommended`, so list rules explicitly. Pin it exactly (see [ci.md](../ci.md#dependencies)).
- `@stylexjs/valid-styles` with **`propLimits`**: bans raw colours, lengths, durations, easings and z-index on chosen properties ([Motion](./0187-motion.md) names which properties).
- Plus `chef/no-raw-stylex-values`: closes the `color-mix()` template hole and `import * as tokens`, and pins z-index to `zIndex.stylex.ts`.
- Plus the official `enforce-extension`, `no-nonstandard-styles` and `no-lookahead-selectors` (warn). `no-conflicting-props` stays off.
- `width`, `height`, `top`, `left`, `right` and `bottom` are **not** unrestricted: `propLimits` bans them in favour of the logical forms in [Logical properties](./0179-logical-properties.md). `display` stays unrestricted, and `inline-size` / `block-size` are what a component should reach for.

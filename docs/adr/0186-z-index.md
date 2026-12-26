# z-index

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#z-index](../theme.md#z-index)

## Decision

- One `zIndex.stylex.ts` of `defineConsts` for **in-flow** UI only. **No `dialog`/`popover` keys**: top-layer surfaces (`showModal()`, Popover API) don't need z-index.
- `propLimits` `zIndex: [0, 'auto']` + `tokenModules`.
- **PLACEHOLDER** names `base`/`raised`/`sticky`/`header`/`toast` — not the Chef Llama scale.

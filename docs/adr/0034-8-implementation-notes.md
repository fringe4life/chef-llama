# 8. Implementation notes

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/chart.md#8-implementation-notes](../chart.md#8-implementation-notes)

## Decision

- StyleX, static classes only; per-mark numbers arrive as custom properties on the element (`--g`, `--t`, `--pg`, `--pt`, `--max`). A count must never share a property name with a colour token — that bug silently painted nothing once already.
- `font-variant-numeric: tabular-nums` on every figure. `font-weight: 600` is a no-op in the current mono stack (400/500/600 render identically; only 700 differs), so do not rely on weight for emphasis.
- The bar's `block-size` is cosmetic (fixed 11 px / 9 px); **length** encodes the value.

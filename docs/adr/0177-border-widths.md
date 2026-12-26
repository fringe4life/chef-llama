# Border widths

- Status: Accepted
- Date: 2026-11-21
- Topic: [docs/theme.md#border-widths](../theme.md#border-widths)

## Decision

- **Three widths, named, never multiplied.** `--border-width-thin` `1px`, `--border-width-medium` `2px`, `--border-width-thick` `3px`. The names carry `-width-` because `--border` is already the colour token, and a `--border-thin` one line away from it reads as either.
- These are **exempt from the [three bases](./0175-radius-and-spacing.md).** A 1px border derived from a tight base becomes 0.88px, and browsers round sub-pixel hairlines differently per display density, so the same rule goes pale on one screen and fat on another. The hairlines in [design.md](../design.md) depend on staying exactly 1px at every density setting.
- `thin` is the default — the canvases use it 289 times against four uses of `2px`. `medium` is emphasis: focus ring, active tab, selected row. `thick` is held for a heavy rule and is **unused today**; it exists so the next one has a name rather than a bare `3px`.
- Set the width through the token in the shorthand: `border: var(--border-width-thin) solid var(--border)`, and the same inside a ring, `box-shadow: inset 0 0 0 var(--border-width-thin) var(--chart-rim)`.

# Chart marks

- Status: Accepted
- Date: 2026-11-21
- Topic: [docs/theme.md#chart-marks](../theme.md#chart-marks)

## Decision

- **Two colours, five derivations, one register.** The usage chart's only colours are two `light-dark()` pairs; everything else it paints is a `color-mix()` derivation of them, per [`color-mix()`](./0185-color-mix.md). There is no third chart colour and no `--chart-3` … `--chart-5`.
- Same value rule as the rest of the theme: the two marks take one `light-dark()` pair each from the palette, and the **ratios below are the decision**, not any colour. How the chart reads the tokens — which mark is current, why the rim cannot be dropped — is [chart.md](../chart.md).

| Token | Derivation | Role |
|---|---|---|
| `--chart-gift` | one `light-dark()` pair from the palette | Current period, gift (free) segment |
| `--chart-credit` | one `light-dark()` pair from the palette | Current period, credit (paid) segment |
| `--chart-gift-wash` | `color-mix(in oklab, var(--chart-gift) 45%, var(--background))` | Previous period, gift |
| `--chart-credit-wash` | `color-mix(in oklab, var(--chart-credit) 45%, var(--background))` | Previous period, credit |
| `--chart-gift-ink` | `color-mix(in oklab, var(--chart-gift) 70%, var(--foreground))` | Gift count figure |
| `--chart-credit-ink` | `color-mix(in oklab, var(--chart-credit) 70%, var(--foreground))` | Credit count figure |
| `--chart-rim` | `color-mix(in oklab, var(--foreground) 40%, var(--background))` | Rim on the previous-period bar |

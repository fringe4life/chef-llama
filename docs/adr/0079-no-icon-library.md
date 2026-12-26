# No icon library

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#no-icon-library](../icons.md#no-icon-library)

## Decision

- No Lucide, Simple Icons, Tabler, Phosphor or Iconify, and no icon package or sprite dependency. Every product pictogram is a custom SVG drawn in the file that uses it.
- Pictograms animate with in-file CSS, `light-dark()` and `prefers-reduced-motion`. Steam, blink and stir are the only animated parts the product has today.
- OAuth marks are the exception: they come from official brand kits only (Google in v1; any later provider likewise).
- The drawing grammar is the one the Saffron boards already use (Saffron 2–5): an outlined vessel with solid dark handles, saffron for what is being cooked, green for raw garnish, and steam that starts when a surface is hovered or focused.

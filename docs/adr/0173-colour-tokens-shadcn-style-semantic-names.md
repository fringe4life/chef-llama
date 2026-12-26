# Colour tokens: shadcn-style semantic names

- Status: Accepted
- Date: 2026-11-21
- Topic: [docs/theme.md#colour-tokens-shadcn-style-semantic-names](../theme.md#colour-tokens-shadcn-style-semantic-names)

## Decision

- These are the **shadcn-style semantic theming tokens**: `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive` (each with a `-foreground` pair where text sits on it), `--border`, `--input`, `--ring`. The table gives each name its role; `--radius` is under [Radius and spacing](./0175-radius-and-spacing.md).
- Each colour token is one full colour per scheme: `--x: light-dark(oklch(...), oklch(...))`. No HSL channel triples and no `hsl(var(--x))`.
- **Names and roles here, values elsewhere.** No palette is chosen: four exist on `.kombai/canvas/landing.canvas` (paprika, beet, saffron, moss) and more may come. A colour value lives in the canvas while it is being decided, and then in the file that declares and uses it (`*.stylex.ts` `defineVars`). This file carries no colour value.

| Token | Role |
|---|---|
| `--background` | Page |
| `--foreground` | Body text |
| `--card` | Surfaces |
| `--card-foreground` | Text on card |
| `--popover` / `--popover-foreground` | Popover, dialog |
| `--primary` | Actions |
| `--primary-foreground` | Text on primary |
| `--secondary` | Quiet chrome |
| `--secondary-foreground` | Text on secondary |
| `--muted` | Wells, idle chips |
| `--muted-foreground` | Helper text |
| `--accent` | Highlights, saved |
| `--accent-foreground` | Text on accent |
| `--destructive` | Remove chip |
| `--destructive-foreground` | Text on destructive |
| `--border` | Dividers |
| `--input` | Input borders |
| `--ring` | Focus |

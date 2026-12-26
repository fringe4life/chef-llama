# Tokens are the theme

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#tokens-are-the-theme](../theme.md#tokens-are-the-theme)

## Decision

- The theme **is** the shadcn-style **named CSS custom properties**: `background`/`foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `radius`, and the two [chart marks](./0174-chart-marks.md). Every custom property in the app comes from this theme.
- The name is **Chef Llama**. Token **values** live in StyleX `defineVars` in `*.stylex.ts` (for example `src/lib/theme/tokens.stylex.ts`), using **`--` keys** so the emitted CSS custom properties keep those names (no hashes). Official StyleX docs: `defineVars` creates global CSS variables; `light-dark()` is a supported colour value (`primaryColor: 'light-dark(black, white)'` in the light/dark recipe). Native `<dialog>` / `[popover]` still read `var(--background)` and friends. There are no product-specific extra colour tokens beyond the [chart marks](./0174-chart-marks.md).
- `src/lib/theme/tokens.css` is **not** the token value source. It holds only the raw CSS StyleX cannot express (see [Native overlays](./0189-native-overlays.md)).
- Not the shadcn / bits-ui component pack. No StyleX `createTheme`.
- Groups: colour, radius, type, spacing.

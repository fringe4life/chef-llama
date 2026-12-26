# Typography variants

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/theme.md#typography-variants](../theme.md#typography-variants)

## Decision

- Named StyleX typography variants lock **`fontSize`, `fontWeight`, `lineHeight` and `letterSpacing` together**. Components compose `stylex.attrs(typography.body, styles.root)`; agents add a new variant rather than setting those properties ad hoc. This is stricter than dollar-holler `money()`.
- `font-synthesis: none` on `:root` in `tokens.css`, repeated as `fontSynthesis: 'none'` on each variant.
- Lint: `chef/no-adhoc-typography` (the four properties are banned outside `typography.styles.ts`) and `chef/no-faux-font-weight` (per-family shipped-weight map). See [lint.md](../lint.md). The fourteen variants live in `src/lib/theme/typography.styles.ts`. `@stylexjs/enforce-extension` reserves `*.stylex.ts` for `defineVars` / `defineConsts` exports, so the closed set cannot sit in `typography.stylex.ts`. `chef/stylex-file-roles` requires shared `stylex.create()` recipes to use `*.styles.ts`.
- Family names are settled in [Fonts](./0181-fonts.md), the weight map in [Type limits](./0182-type-limits.md), and the values below are no longer stand-ins.
- **The vocabulary is closed at fourteen, and the face is inside the variant rather than beside it.** `ui` and `figure` are the same four numbers with a different face, so a family toggle would let two jobs trade places without a diff. Every cell is a rung, so the table can satisfy the rule it is subject to. Weights are 400 or 700, never 600.

  | Variant | Face | Size | Weight | Leading | Tracking | Job |
  |---|---|---|---|---|---|---|
  | `ui` | sans | `xs` 12 | 400 | `ui` | 0 | Label, nav item, meta line, table cell |
  | `uiStrong` | sans | `xs` 12 | 700 | `ui` | 0 | Row number or initials, the only emphasis in a dense table |
  | `prose` | sans | `sm` 14 | 400 | `body` | 0 | Body copy that runs past a line |
  | `chrome` | sans | `sm` 14 | 700 | `ui` | 0 | Button and link label |
  | `caps` | mono | `2xs` 10 | 400 | `ui` | `caps` | Uppercase label above a figure or a column |
  | `figure` | mono | `xs` 12 | 400 | `ui` | 0 | Any figure that aligns with another, dates included |
  | `figureMeta` | mono | `xs` 12 | 400 | `tight` | `display` | Figure inside a fixed card meta row |
  | `heading` | sans | `base` 16 | 700 | `body` | `tight` | Section heading inside a page |
  | `pageTitle` | sans | `xl` 24 | 700 | `tight` | `display` | The one title at the top of a page |
  | `wordmark` | display | `xl` 24 | 400 | `solid` | `display` | Chef Llama, once per surface |
  | `dishName` | display | `xl` 24, `2xl` 30 at card ≥ 780 | 700 | `tight` | `tight` | Recipe name on a card |
  | `rank` | mono | `xl` 24, `lg` 18 at card ≤ 379 | 400 | `solid` | 0 | Position in a ranked list |
  | `price` | mono | `2xl` 30 | 400 | `solid` | `display` | Largest figure on a surface: a price or a band total |
  | `hero` | display | `4xl` 40 | 700 | `tight` | `display` | Landing headline, one per page |
- **Two variants carry a conditional, and it is a container, not the viewport.** `dishName` and `rank` scale with the card: measured at 390 and 720 every card title is 24 px, and the 30 px belongs to the full-width lead card at the plate width. The manifest therefore records a tuple list per variant, not one tuple.
- **The vocabulary has the same gate as its own definition.** Four checks, none of which restates the ladder: values must be rung references, so a literal `'1.55'` or `13` fails; `typography.manifest.json` records each variant with a job and a budget, and a test fails when a variant or a distinct quintuple appears without that manifest changing in the same commit; the table above is asserted against the manifest both ways; and the emitted CSS is checked after `vite build` for any typography value that is not a theme `var()`, which is the only layer that sees inline styles, `tokens.css` and a component composing two variants.
- **Measured 19 Nov 2026** by `scripts/typography-census.mjs` over the 20 product nodes, `type.canvas` excluded as a specimen plate: 485 typography declarations at 100% named coverage on all five axes, 0 off-token values, 76 rule-level combinations. At element level the same board went from 11 sizes / 18 leadings / 21 trackings / 5 weights / 4 faces to 8 / 4 / 4 / 2 / 3.

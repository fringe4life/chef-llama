# StyleX

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#stylex](../lint.md#stylex)

## Decision

- `@stylexjs/valid-styles` + `propLimits`, `chef/no-raw-stylex-values`, `chef/no-adhoc-typography`, `chef/no-adhoc-dividers`, `chef/no-faux-font-weight`, `enforce-extension`, `no-nonstandard-styles`, `no-lookahead-selectors` (warn; treated as **discouraged** — with `--max-warnings=0` a warning still fails the hook and CI). Details in [theme.md](../theme.md).
- `chef/prefer-named-grid-areas` (`error`, **discouraged**): in `stylex.create` / `stylex.defineVars` objects, if `display` is `'grid'` or `'inline-grid'` and `gridTemplateColumns` or `gridTemplateRows` is set, `gridTemplateAreas` is required. Built-in exception (no disable needed): the columns/rows value is a `repeat(auto-fill|auto-fit, …)` or minmax-only track list. Belt: `no-restricted-syntax` flags numeric `gridColumn` / `gridRow` / `gridArea` / `gridColumnStart|End` / `gridRowStart|End` (number literals or strings starting with a digit). StyleX `valid-styles` does not enforce this. Pair of selectors per key (string form + number form):
  ```js
  {
    selector: "Property[key.name='gridColumn'][value.type='Literal'][value.value=/^\\s*\\d/]",
    message: "Use a named grid area (gridArea: 'content'), not a numeric grid-column line. See docs/theme.md. Disable only with a reason."
  },
  {
    selector: "Property[key.name='gridColumn'][value.value=type(number)]",
    message: "Use a named grid area (gridArea: 'content'), not a numeric grid-column line. See docs/theme.md. Disable only with a reason."
  }
  ```
  Same pair for `gridRow`, `gridArea`, `gridColumnStart`, `gridColumnEnd`, `gridRowStart`, and `gridRowEnd`. Named areas and `span` with a name are allowed. Hatch: `eslint-disable-next-line chef/prefer-named-grid-areas -- <reason>` (`eslint-comments/require-description`). No `*.discouraged.*` suffix and no path allowlist.
- **No `src/app.css`.** Token *values* live in StyleX `defineVars` (`*.stylex.ts`, `--` keys, including `light-dark()` colour strings). The remaining raw CSS (`color-scheme` / `:has()` scheme switching, `font-synthesis`, `@property` if used, `::backdrop` / `@starting-style` / UA-drawn overlays) lives in `src/lib/theme/tokens.css`, imported from `src/routes/+layout.svelte` as `import '#lib/theme/tokens.css'`. That import is the Vite CSS asset `@stylexjs/unplugin` appends compiled StyleX to (docs: provide a CSS entry so Vite emits an asset; if none exists the plugin may emit an unlinked `stylex.css`). Do not add an `@stylex;` at-rule: it is only for `@stylexjs/postcss-plugin` (which replaces it); unplugin never looks for it and a box build with unplugin 0.19.2 left a leftover `@stylex;` in the production CSS ([theme.md](../theme.md#native-overlays)). Enforcement: `chef/no-app-css` (`error`) on `src/app.css` under `language: "css/css"` — if the file appears, report "do not add `src/app.css`; import `$lib/theme/tokens.css` from the root layout." Plus a `preToolUse` deny on Write/Delete of `src/app.css` (see [cursor-hooks.md](../cursor-hooks.md) and [theme.md](../theme.md#native-overlays)).
- **Compiled-CSS backstop, after `vite build`.** StyleX objects and SVG in-file CSS are invisible to ESLint once compiled. On the emitted stylesheet, fail unless:
  - StyleX emitted the `@layer` order line (including `reset` and `base` from `useCSSLayers: { before: ['reset', 'base'] }`) and wrapped its rules in layers ([theme.md § Reset and cascade layers](../theme.md#reset-and-cascade-layers));
  - nothing **unlayered** outside `@media (prefers-reduced-motion: reduce)` sets `animation-iteration-count`, `scroll-behavior`, or `--duration-*`.
  SVG icon in-file CSS ([icons.md](../icons.md)) is unlayered by default. It must sit inside a layer, or use the `--duration-*` tokens, so it cannot out-specify the unlayered `*` rule that sets `animation-iteration-count: 1` under `reduce`.

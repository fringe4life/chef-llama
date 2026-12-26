# Native overlays

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#native-overlays](../theme.md#native-overlays)

## Decision

- Popover API for chips, the card ⋯ menu and the account menu. `<dialog>.showModal()` for credits exhausted, sign-in required and unsaved leave. Invokers (`commandfor` / `popovertarget`). No Radix/shadcn JS, no polyfilled dropdowns.
- **No CSS anchor positioning**: it is above the floor in all three engines (Chrome 125, Firefox 147, WebKit 26), so it is a floor decision rather than a progressive enhancement — see [Browser floor](./0188-browser-floor.md). Popovers use plain top-layer placement styled by the theme.
- Component `<style>` blocks are banned (see [lint.md](../lint.md)).
- **No `src/app.css`.** SvelteKit's default `app.css` is not used (the official StyleX SvelteKit example fills it with a raw `@layer resets` — the bypass we are stopping). Import `src/lib/theme/tokens.css` from `src/routes/+layout.svelte`:
  ```ts
  import '#lib/theme/tokens.css';
  ```
  `@stylexjs/unplugin` needs a Vite-emitted CSS asset to append compiled StyleX to ([unplugin docs](https://stylexjs.com/docs/api/configuration/unplugin/): "Provide a CSS entry so Vite emits an asset for the plugin to append to"; fallback is an unlinked `stylex.css`). `tokens.css` is that entry. If the append misses it, set `cssInjectionTarget` to that file. **Do not add an `@stylex;` at-rule.** That directive is only for `@stylexjs/postcss-plugin`, which *replaces* it with generated CSS ([PostCSS plugin README](https://github.com/facebook/stylex/blob/main/packages/@stylexjs/postcss-plugin/README.md)). The Vite/unplugin path never looks for it: `pickCssAssetFromRollupBundle` in the unplugin source appends to an emitted `index.css` / `style.css` (hashed or not) or the first `.css` asset. Official `examples/example-sveltekit/src/app.css` and `examples/example-vite/src/index.css` have no `@stylex;`. A box build with `@stylexjs/unplugin` 0.19.2 (16 Nov 2026 NZDT) still injected compiled styles when the entry had no directive; when `@stylex;` was present it was left behind in the production CSS, not consumed.
- **`tokens.css` is only what StyleX cannot express:** `:root { color-scheme: light dark; }` and the `:root:has(> body[data-colorscheme="…"])` rules (required for `light-dark()` to resolve, including values emitted by `defineVars`), `font-synthesis: none` on `:root`, `@property` if we use it, and overlay CSS (`::backdrop`, `@starting-style` entry motion, UA-drawn parts). Every overlay value is a theme custom property (`var(--…)`). Colour, radius, type and spacing **values** belong in `defineVars`, not here. No component or page layout, no unnamed grids, no box-sizing/reset layer (document reset is `reset.css` under `@layer reset`; see [Reset and cascade layers](./0190-css-cascade-layers-and-unlayered-reduced-motion-reset.md)). Enforcement: `chef/no-app-css` plus a `preToolUse` deny on `src/app.css`; a tighter `chef` rule for `tokens.css` contents can be added later (see [lint.md](../lint.md#stylex)).

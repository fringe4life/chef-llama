# CSS cascade layers and unlayered reduced-motion reset

- Status: Accepted
- Date: 2026-12-13
- Topic: [docs/theme.md#reset-and-cascade-layers](../theme.md#reset-and-cascade-layers)

## Decision

- **StyleX layers sit after `reset` and `base`.** Unplugin config is `useCSSLayers: { before: ['reset', 'base'] }`. That prepends those two names on StyleX's `@layer` order line, then wraps compiled atomic classes and `defineVars` defaults in StyleX's own layers. `reset` and `base` therefore lose to a component class, which is what a reset is for.
- **`reset.css` is `@layer reset`.** Zero tokens: box-sizing, the `*:not(dialog)` margin zero, media `display: block` / `max-inline-size: 100%`, `font: inherit` on form controls. Contents and exclusions are tracked under `doc:theme`; the layer is settled.
- **Global base rules are `@layer base`:** `body` (family, size, leading, colour, background), the `:focus-visible` ring, native overlay CSS (`::backdrop`, `@starting-style`, UA-drawn parts), and the smooth-scroll opt-in (`@media (prefers-reduced-motion: no-preference) { :root { scroll-behavior: smooth } }`). Which file holds those rules (`tokens.css` or a `base.css` beside it) is tracked under `doc:theme`.
- **The reduced-motion block stays unlayered.** It is the one place unlayered CSS is allowed on purpose:
  ```css
  @media (prefers-reduced-motion: reduce) {
    :root {
      --duration-tick: 0.01ms;
      --duration-quick: 0.01ms;
      --duration-base: 0.01ms;
      --duration-slow: 0.01ms;
    }
    *, ::before, ::after { animation-iteration-count: 1; }
  }
  ```
  Unlayered normal declarations outrank every layered declaration, regardless of specificity or source order. So `:root` beats StyleX's layered `defineVars` defaults, and `*` beats StyleX's layered atomic classes. No `!important`, and no `:not(#\#)` specificity tricks. What the tokens do under `reduce` is [Motion](./0187-motion.md).
- **Do not declare a named "after" layer in `reset.css`.** A `@layer after` (or any new name) that appears in the entry file *before* the compiled StyleX block would lock that name into the layer order ahead of StyleX. `useCSSLayers.before` is the only way to name layers that must precede StyleX; anything that must follow StyleX has to stay unlayered, which is why the reduce block is not `@layer base`.

# Spike: prefer-logical-properties over stylex.create

Working material, not a decision. The decision belongs in the **Open** section of [docs/theme.md](../../docs/theme.md).

## Run

```sh
cd spikes/prefer-logical-properties
bun install
node --test
```

49 cases, all passing. The spec is `stylex-logical.test.mjs`; the rule and its map are beside it because a fixture with nothing to test proves nothing.

## What it establishes

| Claim | Where |
| --- | --- |
| A StyleX-aware rule is buildable: 44 property pairs, 4 value-keyword pairs, rename suggestions, and it walks `:pseudo` and `@media` containers | `prefer-logical-properties on stylex.create` |
| It survives the real file types: a `*.stylex.ts` module and a `.svelte` `<script lang="ts">` | the `.ts` and `.svelte` suites |
| `@eslint/css` `prefer-logical-properties` cannot see a `stylex.create` object: zero messages on one | `cannot reach a stylex.create object` |
| That same rule maps `overflow-x` to `overflow-inline`, which is above the floor in Chromium and WebKit | `suggests overflow-inline for overflow-x` |
| vanilla-extract's `prefer-logical-properties` fires on its own `style()` call and never on `stylex.create` | the two vanilla-extract cases |
| `propLimits` with `limit: null` bans a property and prints its `reason`; `limit: []` is not a ban and lets `initial` through | `what propLimits already does` |

## What it cannot catch

These are `valid` cases on purpose, so the holes are asserted rather than discovered in review:

- shorthands and their physical value orders: `margin: '8px 0'`, `padding: '4px 8px'`, `borderRadius: '4px 4px 0 0'`, `inset`, `borderWidth`, `borderLeft`
- physical keywords inside a shorthand, and gradient directions
- hyphenated keys (`'margin-left'`, which StyleX does not accept anyway), spreads (`...base`), computed keys (`[key]`)
- `style=` attributes in markup, and anything already compiled to CSS

## Cost

About 200 lines including the map, maintained in this repo, for a check `propLimits` can already make with one `limit: null` entry per physical property. The marginal value is a single map instead of 44 config entries, plus the suggestion fix, plus a message that names the replacement.

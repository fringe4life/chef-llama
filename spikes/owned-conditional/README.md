# Spike: owned-conditional

Working material, not a decision. The decision belongs in the **Open** sections of [docs/lint.md](../../docs/lint.md) and [docs/theme.md](../../docs/theme.md).

## Run

```sh
cd spikes/owned-conditional
bun install
node --test
```

30 cases, all passing. The spec is `owned-conditional.test.mjs`; the rule is beside it because a fixture with nothing to run proves nothing.

## The shape

The third StyleX lint shape, after reset-owned (`chef/no-reset-restatement`, banned outright) and one-time-global (`chef/no-onetime-global`, banned outright):

> **owned-conditional** — legal everywhere except inside a container key the base layer owns.

Cheap in StyleX and awkward in plain CSS, because the media query is an object key rather than an at-rule ancestor you have to walk.

## What it owns

| Property | Why |
| --- | --- |
| `transition`, `transitionDuration`, `transitionDelay` | the four `--duration-*` tokens are overridden under `reduce` |
| `animation`, `animationDuration`, `animationDelay` | same |
| `animationIterationCount` | not a token and cannot be one: an infinite animation left at 0.01ms is a flicker loop, not a reduced-motion experience |

## What it deliberately leaves legal

| Property | Why |
| --- | --- |
| `transitionProperty` | narrowing it to `opacity` inside the `reduce` block is the per-surface mechanism that honours Motion's "opacity survives" |
| `transitionTimingFunction`, `animationTimingFunction` | Motion keeps the easing and drops the travel |
| `animationName` | not a duration |
| anything inside `@media (prefers-reduced-motion: no-preference)` | enabling motion only when it is welcome is a choice, not a duplicate |

The container is a parameter, so the same shape can own `prefers-contrast` or a named `@container` later. Unspaced, boolean and compound `reduce` queries all match; `no-preference` never does.

## What it cannot see

- spread entries in the owned object, and computed keys
- declarations written in raw CSS (`base.css`, `tokens.css`), which need the CSS-aware layer instead
- whether the property inside the block was there for a reason

## Why no fixer

Deleting a declaration that exists deliberately is a judgement, so the escape stays a described `eslint-disable-next-line` that the discouraged-tier retro already counts, rather than a suggestion an agent can accept in one keystroke.

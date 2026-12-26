# Logical properties

- Status: Accepted
- Date: 2026-11-21
- Topic: [docs/theme.md#logical-properties](../theme.md#logical-properties)

## Decision

- **Layout is written in logical properties**: `inline-size` / `block-size`, `max-inline-size` / `min-block-size`, `inset-inline-start` / `inset-block-end`, `margin-inline-start` / `padding-inline-end`, `border-inline-start`, and `text-align: start` / `end`. There is no `writing-mode` switch in the product; the reason is that the horizontal and vertical axes are named everywhere, so a box that is rotated or narrowed later does not silently carry a stale `width`.
- Do not convert, because no logical form exists or none helps: the `width`/`height` **attributes** on the SVG marks and views (markup, not CSS), `transform: translateX(-50%)` centring (translate is physical by definition), the chart arrow's `rotate`, and logical corner radii (`border-start-start-radius`) which buy nothing at these radii.
- The floor covers all of it — `inset-inline-start` lands at Chrome 87 / Safari 14.1 / Firefox 63, well below the [browserslist floor](./0188-browser-floor.md) in [`package.json`](../../package.json).
- Enforcement is the `propLimits` change below, not discipline: `width`, `height`, `top`, `left`, `right` and `bottom` are banned on chosen properties in favour of their logical forms.
- **Inline `style` attributes are in scope.** The first pass rewrote `<style>` blocks only, so the visually-hidden pattern (`inline-size: 1px; block-size: 1px`) and one `max-inline-size: 76ch` on a note survived in attributes until the scales rollout swept them. A check that reads only stylesheets will miss these.
- **At-rule queries use the range syntax**, never `min-width` / `max-width`: `@container account (inline-size >= 21rem)`, `@container (inline-size <= 800px)`, and `(width >= …)` in a `@media`. The feature is `inline-size` for a container and `width` for the viewport; a named container keeps its name before the parenthesis. Keep the boundary inclusive — `(max-width: 800px)` is `(inline-size <= 800px)`, not `<`.

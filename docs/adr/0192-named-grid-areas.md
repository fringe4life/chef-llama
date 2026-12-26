# Named grid areas

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/theme.md#named-grid-areas](../theme.md#named-grid-areas)

## Decision

Prefer `gridTemplateAreas` (for example `"header" "content" "footer"` on small containers and `"header header" "sidebar content" "footer footer"` at a container query around 768 px, or the usage-chart rail in [chart.md](../chart.md)) over anonymous track grids and numeric line placement. Lint: `chef/prefer-named-grid-areas` plus numeric-line `no-restricted-syntax`, with a built-in exception for `repeat(auto-fill|auto-fit)` and minmax-only tracks (see [lint.md](../lint.md#stylex)).

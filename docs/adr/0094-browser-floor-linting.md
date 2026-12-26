# Browser-floor linting

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/lint.md#browser-floor-linting](../lint.md#browser-floor-linting)

## Decision

- The machine-readable floor is the explicit `browserslist` array in [`package.json`](../../package.json). Rationale lives in [theme.md](../theme.md#browser-floor). Do not replace the array with a Baseline query, and do not copy the queries into `docs/`.
- **JS:** `eslint-plugin-compat` as above. It honors the `package.json` browserslist and, with `svelte-eslint-parser`, sees Svelte `<script>`.
- **Raw CSS** (`tokens.css`): `@eslint/css` `css/use-baseline` at `{ available: 2024 }`. `"widely"` is too strict today (it flags load-bearing `light-dark()`). Do not use doiuse-based CSS browser checks: they missed both allowed modern features and below-floor `position-anchor` in the 16 Nov 2026 box test.
- **StyleX objects** are not visible to CSS linters. Backstop: lint compiled CSS in CI once the build exists (layers and unlayered reduce: [StyleX](./0093-stylex.md)), plus the LightningCSS `cssTarget` tracked under `doc:theme` / `doc:lint`.
- Human mapping: since the 26 Dec 2026 raise the floor in [`package.json`](../../package.json) sits **above** Baseline 2024 in every engine — the Chromium, WebKit and Gecko versions in that array are later than Baseline 2024 — so `{ available: 2024 }` is now **stricter** than browserslist and will flag floor-legal raw CSS such as `text-box-trim` (inside the current Chromium and Gecko floor, Baseline in neither). That errs in the safe direction and is the reverse of the 16 Nov 2026 caveat, where `{ available: 2024 }` could allow a 2024 feature the older Chromium floor lacked. Close the gap by moving the Baseline year when compiled-CSS linting exists, never by lowering the floor.

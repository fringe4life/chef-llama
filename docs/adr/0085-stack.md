# Stack

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/lint.md#stack](../lint.md#stack)

## Decision

- **ESLint 10+** flat `eslint.config.js` + **Fallow** (project graph) + **`svelte-check --tsgo`** (type gate). Not Oxlint/Biome, not `@antfu/eslint-config`. MCP: `@eslint/mcp` + `fallow-mcp`.
- Plugins:
  - `eslint-plugin-svelte` (recommended)
  - `@stylexjs/eslint-plugin`
  - `@effect/eslint-plugin` (barrels only)
  - `eslint-plugin-slop` (`createSlopConfig()`), **kept** (see § eslint-plugin-slop below)
  - `eslint-plugin-compat` (`compat/compat` at `error`, `lintAllEsApis: true`) on `*.{js,ts,svelte}` via `svelte-eslint-parser`
  - `@eslint/css` (`css/use-baseline` at `error` with `{ available: 2024 }` on `*.css`)
  - `eslint-plugin-sonarjs` (`recommended`) on `*.{js,mjs,cjs,ts,mts,cts,svelte}` so SonarJS smells fail lint before SonarCloud
  - `@html-eslint/eslint-plugin` (`html/require-title` at `error`) on `src/app.html` (Sonar `Web:PageWithoutTitleCheck`)
  - local `chef/*`
- No `recommendedTypeChecked` in v1 (slow and noisy with Effect). SonarJS rules that need type information stay on SonarCloud until a type-aware ESLint project covers `scripts/` and `tests/`.
- Fallow `bulletproof` (see [folder-organisation.md](../folder-organisation.md)). Pin `fallow` and `fallow-type-aware` to the same exact version (see [ci.md](../ci.md#dependencies)).

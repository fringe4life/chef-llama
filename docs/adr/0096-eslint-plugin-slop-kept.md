# eslint-plugin-slop: kept

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#eslint-plugin-slop-kept](../lint.md#eslint-plugin-slop-kept)

## Decision

**Status:** decided. `eslint-plugin-slop` stays in the merged config (`createSlopConfig()`), with the overrides below.

**What it is.** Sources, read 16 Nov 2026 NZDT: npm registry metadata + the published 0.1.3 tarball README and `dist/index.mjs`; repo https://github.com/antfu/eslint-plugin-slop.
- `eslint-plugin-slop@0.1.3` (latest; published 3 Sep 2026; first release 2 Sep 2026). Author Anthony Fu, MIT. Peer `eslint ^10.0.0`; one dependency (`diff`). Self-description: "ESLint rules for guarding AI slops in code."
- `createSlopConfig()` turns **every rule on as `error`** and returns two flat-config entries:
  - a "universal" entry (`no-em-dash`) for every language in the surrounding config;
  - a "javascript" entry for `**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}` only. **`.svelte` is not in that glob**, so the syntax rules skip Svelte `<script>` unless we add a `files` override.
- By default it only reports on **recently changed lines**: `inspection: 'recent-changes'` diffs against `HEAD~5` via git. Other modes are `uncommitted` and `full`. Without git history (e.g. a shallow CI checkout) it inspects the whole file.

| Rule | Reports |
|---|---|
| `slop/no-em-dash` | every literal U+2014 em dash, in any parser-compatible language |
| `slop/no-trivial-functions` | low-use (default < 5 refs), non-exported property-access or pass-through wrapper functions |
| `slop/max-comment-length` | comment blocks over 50 words (JSDoc ignored by default) |
| `slop/no-jargon` | inflated vocabulary in comments ("utilize", "delve"…), with suggestions |
| `slop/prefer-jsdoc` | `//` comments above an export or member; autofixes them to `/** */` |
| `slop/no-trivial-type-aliases` | top-level TS aliases that resolve to `unknown` or a primitive |
| `slop/no-static-only-class` | classes with only static members (namespace classes) |
| `slop/no-chained-type-assertions` | two or more nested `as` assertions (except all-`as const`) |

**Compared with our custom rules:**

| Our rule | Slop overlap |
|---|---|
| `chef/no-effect-rune` + hazardous-file suffix/CI | none |
| `chef/no-raw-fetch` | none |
| `chef/no-unapproved-comments` (+ eslint-comments) | `max-comment-length`, `no-jargon` and `prefer-jsdoc` only act on comments, and ours already bans ordinary comments. Those three are mostly redundant. `prefer-jsdoc` **pulls the other way**: it autofixes a `//` into `/** */`, and our policy has JSDoc **off** by default. If adopted, turn `prefer-jsdoc` off (and probably the other two). |
| `chef/no-faux-font-weight`, `chef/no-adhoc-typography`, `chef/no-raw-stylex-values` | none (slop has no CSS/StyleX awareness) |

**What slop adds that ours don't:**
1. `no-em-dash`: a classic AI-text tell, and the only slop rule that also runs on non-JS files (Svelte markup text, Markdown if a Markdown language plugin is configured).
2. `no-trivial-functions`: pointless private wrappers.
3. `no-trivial-type-aliases`: `type Id = string`-style aliases. Note that our ID brands (`RecipeId`, `UserId`, `DietId`, `RecipeSlug`) are Valibot brands, not bare primitives. Check they don't trip it.
4. `no-chained-type-assertions`: `x as unknown as T`.
5. `no-static-only-class`: largely covered by typescript-eslint's `no-extraneous-class` if we enable it (it's in `strict`, which we don't use wholesale).

Its diff-only default also suits agent PRs (noise only on new code).

**Costs and risks:** 0.x and two months old, with a single maintainer. TS/JS-only syntax rules need a manual `files` extension to cover `.svelte`. The git-diff inspection makes results depend on history depth (use `inspection: 'full'` in CI for determinism).

**Config:** `...createSlopConfig({ inspection: 'full', rules: { 'slop/prefer-jsdoc': 'off', 'slop/max-comment-length': 'off', 'slop/no-jargon': 'off' } })`, plus a `files` override adding `**/*.svelte` for the TS rules after a RuleTester check on `svelte-eslint-parser`.

**No "deslop" agent skill.** An agent skill that cleans up AI-style code after the fact is not needed: ESLint does that job on every run (slop plus `chef/no-unapproved-comments`, `chef/no-raw-fetch`, the `$effect` ban, the StyleX rules and the rest), in the editor, in the Cursor hooks, at pre-commit and in CI. A skill is a prompt and can be skipped; a lint rule cannot. (The upstream `deslop` skill is also no longer in Matt Pocock's skills repo.) See [skills.md](../skills.md).

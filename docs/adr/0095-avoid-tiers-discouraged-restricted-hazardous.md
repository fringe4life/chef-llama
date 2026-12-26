# Avoid tiers (discouraged / restricted / hazardous)

- Status: Accepted
- Date: 2026-11-17, 2026-12-26
- Topic: [docs/lint.md#avoid-tiers-discouraged--restricted--hazardous](../lint.md#avoid-tiers-discouraged--restricted--hazardous)

## Decision

Agents use these three names. Each tier's **rule list will grow over time** (weekly `correct` and a human-invoked retro are sources of new rules; see [factory.md](../factory.md)). There is only one file-suffix hatch: **`.hazardous.`**, and only for tier *hazardous*.

| Tier | Name | Hatch | ESLint | CI | Retro / self-review |
|---|---|---|---|---|---|
| A — not preferred | **discouraged** | `eslint-disable-next-line <rule> -- <reason>` only (`require-description`) | **error** | Fails until fixed or disabled with a reason. Keep `--max-warnings=0` in lint-staged, the Cursor `stop` hook and CI (a `warn` would also fail under that flag). | Weekly `correct` counts new disable comments in this set. A rising count means "improve the default or add a skill," not a new doc file. |
| B — moderately bad | **restricted** | Same disable-comment format | **error** | Same as A; a pull request that adds more than a small number of restricted disables can get a sticky comment (threshold: `doc:lint`). | Counted in a separate bucket from discouraged. |
| C — almost always misused | **hazardous** | File suffix `*.hazardous.svelte` / `*.hazardous.ts` / `*.hazardous.svelte.ts` only. `no-restricted-disable` on these rules so a one-line disable cannot bypass the hatch. | **error**, off only in the suffix files (and the existing `scripts/*.mjs` exception for `console`) | Existing `flag-hazardous-files.yml`: label + sticky comment; the job does not fail (lint already failed if the rune or `console` is used outside the hatch). | New or renamed `*.hazardous.*` files are a first-class retro input. |

Starting lists (will grow):
- **discouraged:** `chef/prefer-named-grid-areas` (and its numeric-line belt), `chef/no-adhoc-dividers` (the four [theme.md § Dividers](../theme.md#dividers) variants and their three inks, from `divider.manifest.json`), `no-lookahead-selectors`.
- **restricted:** `chef/no-brand-cast`.
- **hazardous:** `chef/no-effect-rune`, `no-console` and the related `no-restricted-properties` / Effect `Console` bans.

Disable format for tiers that allow it: `eslint-disable-next-line <plugin>/<rule> -- <one-line reason>`. No file-level `eslint-disable` for `chef/*` (`no-restricted-disable` / disable-enable-pair). Do not invent `*.discouraged.*` or `*.restricted.*` suffixes.

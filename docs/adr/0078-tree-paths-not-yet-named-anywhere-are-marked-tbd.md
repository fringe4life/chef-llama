# Tree (paths not yet named anywhere are marked TBD)

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/folder-organisation.md#tree-paths-not-yet-named-anywhere-are-marked-tbd](../folder-organisation.md#tree-paths-not-yet-named-anywhere-are-marked-tbd)

## Decision

```
src/
  routes/                       # Fallow "app" zone
    (static)/  about pricing how-to terms privacy  llms.txt/
    (site)/    +page  recent/  recipes/[slug=slug]/  sitemap-index.xml/
    (app)/     onboarding/  pantry/  saved/  account/{,usage,packs}/
    sign-in/  api/auth/[...all]/  robots.txt/
  features/
    diet/                       # v1 feature, Diet DO
  shared/                       # chip canonicalizer, string-only
    components/primitives/      # Fallow zone; may import theme and shared
    components/patterns/        # may import primitives, theme, and shared
  lib/
    id.ts                       # newId()
    schemas/                    # Valibot (#lib/schemas/*)
    server/cache                # publicCache (#lib/server/cache)
    server/http.ts              # the one raw-fetch exception
    server/log.hazardous.ts     # the sanctioned logger
    theme/tokens.css            # raw leftovers only: color-scheme, overlays (see theme.md)
    theme/tokens.stylex.ts      # defineVars token values (`--` keys)
    theme/stylex-dev-runtime.hazardous.svelte.ts  # StyleX dev $effect hatch
    auth/redirect.ts            # redirectTo helpers (see auth.md)
    saves.remote.ts             # Save remote form() (see caching.md)
  params.ts                     # all Kit 3.2 matchers
  app.html                      # blocking theme script + noscript
routes.manifest.ts              # route → group/cache/csr contract
.env.schema                     # Varlock schema (see security.md)
.env.infisical                  # Infisical plugin init overlay (no secret values)
env.d.ts                        # Varlock-generated ENV types
scripts/synthetic-check.mjs     # synthetic check
scripts/generate-nz-pantry.mjs  # regenerate NZ pantry seed JSON
scripts/validate-nz-pantry.mjs  # shape check for the seed
scripts/lib/nz-pantry-shared.mjs  # shared constants + diet derivation
data/ingredients/               # NZ pantry seed (JSON + sources + review)
alchemy.run.ts                  # IaC
.cursor/hooks.json  .cursor/hooks/   # agent hooks (see cursor-hooks.md)
.husky/pre-commit  .husky/prepare-commit-msg  .husky/commit-msg  # Git hooks
.agents/skills/  skills-lock.json   # agent skills (see skills.md)
.github/workflows/  .github/workflows/actions.lock  .github/dependabot.yml
```
- `*.hazardous.svelte` / `*.hazardous.ts` / `*.hazardous.svelte.ts` are the only files where `$effect` and `console` are allowed, colocated with their feature (see [lint.md](../lint.md)).
- The **Jobs Worker** (DO classes Credit / Diet / Saved / pool, the queue consumer, Stripe Checkout + webhook) is a second Worker. Its folder is TBD.

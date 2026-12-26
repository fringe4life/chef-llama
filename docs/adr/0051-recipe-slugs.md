# Recipe slugs

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#recipe-slugs](../data.md#recipe-slugs)

## Decision

- `/recipes/[slug=slug]`, slug = `{title-slug}-{8-char lowercase Crockford suffix}`. Title part: NFKD, ASCII-fold, lowercase, non-alphanumerics → single hyphen, trimmed, max 50. Fallback `recipe-{suffix}`.
- `UNIQUE(slug)` and `UNIQUE(slug_suffix)`. On conflict, retry the suffix only, never the ULID. Minted at creation and immutable in v1.
- Lookup by `slug_suffix`. A non-canonical param (bare suffix, wrong or missing title) → `redirect(301, '/recipes/' + slug)` in SvelteKit, not Cloudflare Redirect Rules. Unknown → 404, deleted → 410. All `no-store` (see [caching.md](../caching.md#headers-by-route)).
- Cache tags use the ULID: `recipe-{ulid}`. Saved DO lists hold ULIDs. `save_ledger(recipe_id, saver_hash)` with `saver_hash = HMAC(secret, userId)` (Save still uses the ledger; v1 public list is **Recent**, brochure pantry seeds are **Try me** — see [product.md](../product.md#recent)).
- Matchers: a single `src/params.ts` with `defineParams` and the Valibot brands `RecipeSlug` / `RecipeId` / `UserId` / `DietId` (see [caching.md](../caching.md#kit-32-param-matchers)). Mirrors dollar-holler `src/params.ts` + `#lib/schemas/cursor-id.ts`.

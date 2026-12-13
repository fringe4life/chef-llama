# Data: IDs, slugs, Drizzle, D1, Durable Objects, KV, Queues, Vectorize

> Topic file (docs-restructure spike, 16 Nov 2026 NZDT). This file is the only place these decisions live. **Decided** is settled; **Open** is not.

## Decided

### IDs (accepted 15 Nov 2026)
- Every internal primary key is a **ULID, TEXT, lowercase Crockford** `[0-9a-hjkmnp-tv-z]{26}`. That includes the Better Auth `user`/`session`/`account`/`verification` tables via `advanced.database.generateId: () => newId()`. Session tokens stay Better Auth's default random string.
- `newId()` (`src/lib/id.ts`) wraps `ulid@3` `monotonicFactory()`, always lowercased. Drizzle `text("id").primaryKey().$defaultFn(() => newId())`. It is monotonic per isolate only, and the monotonic factory is required.
- This replaces the earlier UUIDv7 draft and Better Auth's default base62 IDs.

### Recipe slugs
- `/recipes/[slug=slug]`, slug = `{title-slug}-{8-char lowercase Crockford suffix}`. Title part: NFKD, ASCII-fold, lowercase, non-alphanumerics → single hyphen, trimmed, max 50. Fallback `recipe-{suffix}`.
- `UNIQUE(slug)` and `UNIQUE(slug_suffix)`. On conflict, retry the suffix only, never the ULID. Minted at creation and immutable in v1.
- Lookup by `slug_suffix`. A non-canonical param (bare suffix, wrong or missing title) → `redirect(301, '/recipes/' + slug)` in SvelteKit, not Cloudflare Redirect Rules. Unknown → 404, deleted → 410. All `no-store` (see [caching.md](./caching.md#headers-by-route)).
- Cache tags use the ULID: `recipe-{ulid}`. Saved DO lists hold ULIDs. `save_ledger(recipe_id, saver_hash)` with `saver_hash = HMAC(secret, userId)` (Save still uses the ledger; v1 public list is **Recent**, brochure pantry seeds are **Try me** — see [product.md](./product.md#recent)).
- Matchers: a single `src/params.ts` with `defineParams` and the Valibot brands `RecipeSlug` / `RecipeId` / `UserId` / `DietId` (see [caching.md](./caching.md#kit-32-param-matchers)). Mirrors dollar-holler `src/params.ts` + `#lib/schemas/cursor-id.ts`.

### Brands enter by a guard
- Four Valibot brands are named: **`RecipeId`**, **`UserId`**, **`DietId`** (each validating lowercase Crockford ULID `[0-9a-hjkmnp-tv-z]{26}` with distinct Valibot brand tags so entity IDs cannot be swapped) and **`RecipeSlug`**. Their schemas live in `#lib/schemas/*`, and `src/params.ts` uses them through `defineParams` (see [caching.md](./caching.md#kit-32-param-matchers)). There is no single `Ulid` brand.
- **A brand enters a value only through its schema.** A guard is the schema run with a matcher, `parse`, `safeParse`, or `is`. **No cast to a brand exists anywhere**: `value as RecipeId`, `as unknown as UserId`, and `<DietId>value` are erased at runtime, so they assert a check nobody ran, and the value then crosses every other module branded on the strength of it. A `toRecipeId` that returns its argument is a comment wearing a type.
- A schema that carries a brand must be able to fail. A brand after a bare `string()` checks nothing.
- **Mints check their own output.** `newId()` / per-entity ID mints and the recipe slug builder produce branded values by passing their output through the same schema, never by casting it. The ULID regex is lowercase-only because `newId()` lowercases.
- Guard failures land in the decided lanes: matcher miss → 404 before load; non-canonical slug → 301; unknown → 404; deleted → 410; remote-function args → validation error. Never a 500.
- Serialization erases a brand. A remote-function arg, `form()` field, Queue message, DO RPC argument, or JSON body is parsed again where it is received.
- A validator may run in the browser; `src/params.ts` and client files still never import `#lib/server/*`.
- Enforcement: the local ESLint rule `chef/no-brand-cast` (see [lint.md](./lint.md)), landing with the app scaffold.

### Query layer and validation
- **Drizzle** on D1 (`Drizzle.D1`) and on SQLite DOs (`Drizzle.DurableObject`), copying dollar-holler's Worker stub pattern. **Valibot** (Standard Schema) for remote-function args, Recipe JSON, Diet fields and `drizzle-orm/valibot`.
- **Not** Effect SQL or `effect/Schema`. Effect is used for typed errors (see [lint.md](./lint.md#effect)). Reylo is parked.
- **Superforms is not used.** Forms go through Kit **remote functions** with Valibot schemas in `#lib/schemas/*` (see also [ai.md](./ai.md#decided)).
- Diet cooking gear (shared with [product.md](./product.md#diet) / [ai.md](./ai.md)):

  ```ts
  method: v.picklist(['fry-pan','saucepan','oven','air-fryer','slow-cooker','pressure-cooker','grill','no-cook'])
  devices: v.optional(v.pipe(v.array(methodEnum), v.maxLength(3)))
  ```

  Intent: primary `method` plus an optional second device; schema `devices` max length is 3.

### Databases and region
- Two D1s: **`AUTH_DB`** (Better Auth tables only) and **`RECIPES_DB`** (recipes with publish/visibility, save ledger, Vectorize source of truth). No cross-DB foreign keys. Popular ingredient-set source rows are **v2** ([v2.md](./v2.md)).
- Both D1s `primaryLocationHint: "oc"`. Do **not** set `placement.region` to `aws:ap-southeast-2`.
- Binding names: `AI`, `AUTH_DB`, `RECIPES_DB`, `RECIPES_INDEX` (Vectorize), `JOBS` (Queue), `CREDITS`, `DIET`, `SAVED` (DO). KV `POPULAR` is **not required in v1** (Recent is a D1 date query; Try me is committed code). Omit until v2 Popular ingredients.

### Durable Objects
- One DO per coordination atom; no kitchen-sink per-user DO.
- Per-user **Credit** SQLite DO, `getByName(userId)`: append-only ledger **plus materialized** `remaining`, `pack_sum`, recent debits and pack history, all updated in the same SQL write. `/account` never scans `RECIPES_DB` or SUMs the ledger. The ledger `id` is unique for the Stripe `event.id` and the generation `jobId`.
- Per-user **Saved** DO: a ULID list pointing at public rows. No D1 saves list, no dual-write.
- **Pool DO** for the shared daily free-cook cap (not a KV UTC counter). Day key and reset alarm at **00:00 UTC**.
- Per-email **OTP-send DO** for the exact send cap (see [security.md](./security.md#rate-limiting)).
- DO classes and the queue consumer live on a **Jobs Worker**. The adapter does not support DO classes in the Kit Worker locally.

### Diet lives in a Durable Object
- "Diet" is the canonical term (not Kitchen, not Profile, which collides with auth, and not Pantry prefs, since Pantry is the chips).
- Per-user **Diet** SQLite DO, `getByName(userId)`. It holds the Diet rows (name, flags, avoid list, **user-chosen staples**, default kcal, servings, **skill**, **method**, optional **devices**) and `active_diet_id`. There is **no** D1 `kitchens`/`diets` table and **no** `cooks.active_diet_id`. Diet is not on the Credit DO.
- Generate calls `getActive()` and reads one row; it never refetches a whole profile list.
- **v1 supports multiple Diets.** A Diet is **required before the first Generate**: **`/onboarding`** creates Diet #1 (devices owned, staples customise, publish defaults explained). `/pantry` then has a Diet switcher for the active Diet, plus add / rename / edit / delete. Deleting the active Diet falls back to another remaining Diet. The site itself stays public.
- **Skill** (three levels) and **method / devices** are v1 Diet columns; this-run toggles may override them for one Generate. Skill affects technique, step detail, parallel steps, and time estimates (see [ai.md](./ai.md)).
- **Avoid list wins over pantry chips.** A pantry Chip that matches the Cook’s avoid list (slug/alias, or selectable group chips `dairy` / `wheat` expanded via `parent` — and `dairy` also via `intrinsic.dairy`) is **swapped** and highlighted, never used as-is (recorded in `swaps`; see [ai.md](./ai.md#recipe-json)). Seed items do **not** store curated allergen codes. The UI states that Cooks must check their own labels. This-run toggles may tighten or loosen diet **flags** and change servings, time, kcal, skill, method, and devices for that Generate only; they can **never** remove or ignore an avoid-list entry. Flag conflicts that remain after this-run toggles (for example vegan Diet + chicken chip with vegetarian still on) also produce a **Swap**, never a silent ignore.

- **Staples** are stored on the Diet (user-chosen / customisable — not a fixed app list). They do **not** count toward the ≥3 pantry-chip Generate minimum. Generate / chip canonicalizer **dedupe** pantry chips that resolve to a staple (slug or alias via the NZ pantry seed) so the AI prompt lists each ingredient once; UI behaviour in [product.md](./product.md#staples).
- Each Recipe row records which Diet it was cooked for (`diet_id` on the Recipe in `RECIPES_DB`). **`diet_id` is never rendered on public pages** (no Diet name, flags, avoid list, or medical diets on `/recipes/[slug]` or Recent cards).
- The Fallow module is `src/features/diet/`. (Multi-Diet was parked as v2; **superseded 21 Nov 2026** — see [product.md](./product.md#diet); the old park note remains in [v2.md](./v2.md).)

### Recent (v1) vs Try me vs Popular ingredients (v2)
- **v1 Recent:** D1 query of **published** recipes ordered by created/published time (newest first). Short Workers Cache; no KV ranking snapshot; no weekly cron. See [product.md](./product.md#recent).
- **v1 Try me:** curated static starter chip lists on `/` (breakfast / lunch / dinner / dessert × tiers). See [product.md](./product.md#try-me).
- **v2:** counted **Popular ingredients** — canonical IDs, sorted ID set per Generate, pairs/triples over 7 days, KV `POPULAR`, cron, cache, sitemap. See [v2.md](./v2.md).

### Canonical NZ pantry ingredients (seed)
- Committed seed: `data/ingredients/nz-pantry.json` (~300–500 everyday NZ items). Sources, licences, NZFCD decision, and regenerate steps: [`data/ingredients/SOURCES.md`](../data/ingredients/SOURCES.md). Manual review queue: [`data/ingredients/MANUAL_REVIEW.md`](../data/ingredients/MANUAL_REVIEW.md).
- **Shape (planned `RECIPES_DB` ingredients table + chip map):** stable `slug` (UNIQUE, kebab-case); ULID `id` minted on D1 load; `name`; `aliases[]`; `category`; optional `parent` (`dairy` | `wheat` — group expansion; bakery may use `wheat` parent with `intrinsic.dairy`); `intrinsic` `{ meat, fish, dairy, egg, animal_derived }`; derived `diets` `{ vegan, vegetarian }` only. No curated `allergens[]` / `allergen_uncertain` / per-item `gluten_free` | `keto` | `halal` | `paleo`. Avoid-list matching + parent expansion + label disclaimer: [`SOURCES.md`](../data/ingredients/SOURCES.md). Valibot field sketch lives there (to land under `#lib/schemas/*` with app code). Validate: `node scripts/validate-nz-pantry.mjs`. Regenerate: `node scripts/generate-nz-pantry.mjs`.

- **Vectorize:** later embed `name` + `aliases` with metadata `slug` (and ULID after D1 load). Distinct from the `recipes` index.
- Feeds the in-process chip synonym map ([ai.md](./ai.md#chips)) and Try me label → canonical ID wiring when that lands. Publish gates already require canonical ingredient IDs ([product.md](./product.md#moderation-approach)).

### Write path (v1)
- Session → Diet DO `getActive()` → Credit DO **`hold(n, idempotencyKey)`** (coalesced SQL, no `await` between writes, no AI inside the DO) → Workers AI granite → Valibot → moderation / quality gates → D1 `batch()` insert of the Recipe (including `diet_id`, publish/visibility) → **`settle`**. **`release`** if AI or Valibot fails, or on cancel. Then Queue `index_recipe` (bge embed + Vectorize upsert + Analytics Engine) for rows that may appear publicly. Credits are always held first, then settled or released; never a one-shot debit before AI. (Persisting a sorted canonical ingredient ID set for Popular ranking is **v2**.)
- D1 stays the store: Generate is one INSERT. Turso/libSQL, Postgres + Hyperdrive (v2) and Basin Pipelines (v3) are parked.
- **Publish defaults:** free-tier → published to Recent by default (after gates); paid Cooks may **opt out** (private). Visibility / publish columns are v1. See [product.md](./product.md#publish-and-privacy).
- Account deletion **deletes** recipes and saves, removes them from Vectorize as applicable, purges tags (`recipe-{ulid}`, `recent`) and wipes the per-user DOs. Old public URLs → 410.

### KV, Queues, Vectorize
- KV `POPULAR` (ranking snapshots) is **not required for v1**. Omit until v2 Popular ingredients.
- One queue with a typed payload: `generate_recipe` (only if inference may exceed the request budget / `rejectIfBusy`) and `index_recipe`. Synchronous Generate on the request path is fine for v1.
- Vectorize `recipes`, 768-d cosine, `@cf/baai/bge-base-en-v1.5`. Batch upserts (never one-vector inserts). Fallback `bge-small` 384-d if cost bites.
- R2 `ingredients` for photos is v2.

### Runtime and IaC
- Alchemy v2 `Alchemy.Stack` + `Cloudflare.Website.SvelteKit` (`cache: { enabled: true }`). Fallback: adapter-cloudflare + `wrangler.jsonc`.
- Effect v4 runs only at server edges (see [lint.md](./lint.md#effect)); tagged errors map to 402/503/502.
- Alchemy, like every dependency, is pinned to an **exact version** in `package.json` (no `^`, `~` or `*`), picked as the latest v2 when coding starts and kept current by the deps review (see [ci.md](./ci.md#dependencies)).

## Open
- Exact publish / visibility column names and private-URL behaviour (see [product.md](./product.md#open)).
- **Skill level labels:** exact three-level picklist (see [product.md](./product.md#open)).
- Queue: when to move Generate off the request path (the `rejectIfBusy` threshold).
- Near-duplicate canonical pantry skip window for Recent (see [product.md](./product.md#quality-publish-gates)).
- Storage (v2 option): nightly near-duplicate merge + 301, and embed only saved recipes.
- Popular ingredients open detail (canonical IDs, thresholds, guest Generates, …) lives under [v2.md](./v2.md).
- **Ingredients D1 load:** exact Drizzle column names / migration; when to mint ULIDs; how avoid-list + parent links are stored on the Diet DO.
- **Manual review** of `data/ingredients/MANUAL_REVIEW.md` (identity / alias rows) before treating the seed as production-canonical.
- Chip canonicalizer: replace the tiny hard-coded synonym map with the seed’s `slug` + `aliases` (and whether unmatched free text stays “held for review” only).
- **Brand file layout:** whether `RecipeId` / `UserId` / `DietId` / `RecipeSlug` types sit beside their schemas in `#lib/schemas/*` or in a type-only module, and where the recipe slug builder lives.
- **Branded columns:** whether Drizzle columns (`RECIPES_DB`, `AUTH_DB`, DO SQLite) carry `.$type<RecipeId>()` / `.$type<UserId>()` / `.$type<DietId>()`, and how the Better Auth CLI-generated `AUTH_DB` schema keeps `.$type<UserId>()` across regeneration.
- **Other brands:** whether `slug_suffix` or Diet `method` earns a brand. Default: no.

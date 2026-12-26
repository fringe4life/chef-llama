# Canonical NZ pantry ingredients (seed)

- Status: Accepted
- Date: 2026-11-27
- Topic: [docs/data.md#canonical-nz-pantry-ingredients-seed](../data.md#canonical-nz-pantry-ingredients-seed)

## Decision

- Committed seed: `data/ingredients/nz-pantry.json` (~300–500 everyday NZ items). Sources, licences, NZFCD decision, and regenerate steps: [`data/ingredients/SOURCES.md`](../../data/ingredients/SOURCES.md). Manual review queue: [`data/ingredients/MANUAL_REVIEW.md`](../../data/ingredients/MANUAL_REVIEW.md).
- **Shape (planned `RECIPES_DB` ingredients table + chip map):** stable `slug` (UNIQUE, kebab-case); ULID `id` minted on D1 load; `name`; `aliases[]`; `category`; optional `parent` (`dairy` | `wheat` — group expansion; bakery may use `wheat` parent with `intrinsic.dairy`); `intrinsic` `{ meat, fish, dairy, egg, animal_derived }`; derived `diets` `{ vegan, vegetarian }` only. No curated `allergens[]` / `allergen_uncertain` / per-item `gluten_free` | `keto` | `halal` | `paleo`. Avoid-list matching + parent expansion + label disclaimer: [`SOURCES.md`](../../data/ingredients/SOURCES.md). Valibot field sketch lives there (to land under `#lib/schemas/*` with app code). Validate: `node scripts/validate-nz-pantry.mjs`. Regenerate: `node scripts/generate-nz-pantry.mjs`.

- **Vectorize:** later embed `name` + `aliases` with metadata `slug` (and ULID after D1 load). Distinct from the `recipes` index.
- Feeds the in-process chip synonym map ([ai.md](../ai.md#chips)) and Try me label → canonical ID wiring when that lands. Publish gates already require canonical ingredient IDs ([product.md](../product.md#moderation-approach)).

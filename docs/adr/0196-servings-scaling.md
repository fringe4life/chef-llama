# Servings scaling

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/v2.md#decided-as-v2-with-the-v1-guard](../v2.md#decided-as-v2-with-the-v1-guard)

## Decision

**Servings scaling**: +/− buttons on the recipe, starting at the Diet's servings, clamped 1–12, no new Generate. Factor = `n / recipe.servings`; scale servings and total kcal (`kcal * n`), freeze minutes and steps, keep ingredient names, add season-to-taste copy (salt and spices don't scale linearly). Later: optional qty + unit scaling, still on the client.

**v1 guard:** v1 shows the recipe exactly as generated. No scaling control on the 0-JS recipe page, and no measured quantities in the Recipe JSON (they would cost about 100–170 extra output tokens per cook).

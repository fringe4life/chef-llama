# Popular ingredients (counted combinations)

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/v2.md#decided-as-v2-with-the-v1-guard](../v2.md#decided-as-v2-with-the-v1-guard)

## Decision

**Popular ingredients** (counted combinations): normalise pantry Chips to **canonical ingredient IDs**; on each Generate record the **sorted ID set**; weekly Jobs Worker cron counts common **pairs** and **triples** over a rolling **7 days** with a **minimum distinct-user** threshold; KV `POPULAR` snapshot feeds typed `/popular` lists; Workers Cache tags + purge; optional `sitemap-popular.xml` refresh. Not a leaderboard of saved Recipes.

**v1 guard:** v1 public list is Recent; brochure seeds are Try me ([product.md](../product.md#recent)). Open detail: `doc:v2`.

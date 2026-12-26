# Recipe view

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/product.md#recipe-view](../product.md#recipe-view)

## Decision

- A Recipe has its own route; a sheet is the same route, narrow. It shows the recipe exactly as generated.
- Servings scaling is **v2** (see [v2.md](../v2.md)).
- **Public privacy:** a published recipe page shows the **recipe only** — never the Cook’s profile, Diet name/flags, avoid list, or medical diets. `diet_id` stays internal for Generate / account history; it is not rendered on the public page. Details: [Publish and privacy](./0140-publish-and-privacy.md).

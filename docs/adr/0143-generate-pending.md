# Generate pending

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/product.md#generate-pending](../product.md#generate-pending)

## Decision

- Stay on `/pantry` while Generate runs, until the Valibot decode succeeds and the row has an id, then `goto('/recipes/{slug}')`. A Recipe URL is always a finished row; never land a live job there.
- v1 pending state is a hashed SVG `<img>` (cupboard drawing, still in draft) with CSS motion. No polling, no fake percentage, no partial Recipe JSON. The Recipe morph is kept. Chat `make_recipe()` uses the same pending.
- SSE / `query.live` phases are v2/v3.

# Write path (v1)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#write-path-v1](../data.md#write-path-v1)

## Decision

- Session → Diet DO `getActive()` → Credit DO **`hold(n, idempotencyKey)`** (coalesced SQL, no `await` between writes, no AI inside the DO) → Workers AI granite → Valibot → moderation / quality gates → D1 `batch()` insert of the Recipe (including `diet_id`, publish/visibility) → **`settle`**. **`release`** if AI or Valibot fails, or on cancel. Then Queue `index_recipe` (bge embed + Vectorize upsert + Analytics Engine) for rows that may appear publicly. Credits are always held first, then settled or released; never a one-shot debit before AI. (Persisting a sorted canonical ingredient ID set for Popular ranking is **v2**.)
- D1 stays the store: Generate is one INSERT. Turso/libSQL, Postgres + Hyperdrive (v2) and Basin Pipelines (v3) are parked.
- **Publish defaults** and visibility columns: [product.md](../product.md#publish-and-privacy).
- Account deletion **deletes** recipes and saves, removes them from Vectorize as applicable, purges tags (`recipe-{ulid}`, `recent`) and wipes the per-user DOs. Old public URLs → 410.

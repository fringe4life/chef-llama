# KV, Queues, Vectorize

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#kv-queues-vectorize](../data.md#kv-queues-vectorize)

## Decision

- KV `POPULAR` (ranking snapshots) is **not required for v1**. Omit until v2 Popular ingredients.
- One queue with a typed payload: `generate_recipe` (only if inference may exceed the request budget / `rejectIfBusy`) and `index_recipe`. Synchronous Generate on the request path is fine for v1.
- Vectorize `recipes`, 768-d cosine, `@cf/baai/bge-base-en-v1.5`. Batch upserts (never one-vector inserts). Fallback `bge-small` 384-d if cost bites.
- R2 `ingredients` for photos is v2.

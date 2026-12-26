# Recent

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/product.md#recent](../product.md#recent)

## Decision

- v1’s public recipe list is **Recent**: a **date-sorted** query of **published** recipes (newest first). It replaces the old Popular *recipe* ranking (impractical: no live ranking, no HN gravity, no save/view counts).
- **Short Workers Cache**, **no cron**, **no ranking snapshot**, **no KV Popular rebuild**. Cache TTLs: [caching.md](../caching.md#headers-by-route).
- Route: **`/recent`** under `(site)`, edge SSR, `csr=false`, 0 JS. Cards are SSR HTML linking to `/recipes/[slug]`.
- Counted **Popular ingredients**: [v2.md](../v2.md).

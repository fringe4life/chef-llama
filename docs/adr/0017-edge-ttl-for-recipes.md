# Edge TTL for recipes

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/caching.md#edge-ttl-for-recipes](../caching.md#edge-ttl-for-recipes)

## Decision

- **v1 baseline for every public recipe:** **browser 300, edge 2592000 (30 days), no `swr`**, tag `recipe-{ulid}`.
- The old split (**Popular recipes: edge one year (31536000)** vs not-on-Popular 30 days) is **dropped**. v1 public list: [product.md](../product.md#recent). v2 Popular: [v2.md](../v2.md).
- Not needed for cost (see above): the 30-day edge TTL is an explicit upper bound that still holds if deploys become rare or cross-version caching is ever turned on. A miss after 30 days costs one Worker run and one D1 read.
- Size estimate behind it: a measured stub recipe page was 1,426 B raw (610 B brotli); a full recipe is likely 5–10 KB raw. Even 1,000 new recipes a day for a year is about 365,000 pages × 10 KB ≈ 3.7 GB, at no storage cost.
- **Private / unpublished** recipes are never `publicCache`d ([product.md](../product.md#publish-and-privacy)).

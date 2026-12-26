# Crawlers hit the cache, not the database

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#crawlers-hit-the-cache-not-the-database](../seo.md#crawlers-hit-the-cache-not-the-database)

## Decision

- Crawler GETs on public pages should be Workers Cache hits, so search traffic never touches D1, KV or Vectorize on a HIT. `/recent` has a **short** TTL ([caching.md](../caching.md#headers-by-route)). Public pages send no `Set-Cookie` and no `Vary: Cookie`; bodies match for every visitor ([caching.md](../caching.md)).

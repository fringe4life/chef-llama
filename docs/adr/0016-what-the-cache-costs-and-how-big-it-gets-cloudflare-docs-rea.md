# What the cache costs and how big it gets (Cloudflare docs, read 16 Nov 2026 NZDT)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#what-the-cache-costs-and-how-big-it-gets-cloudflare-docs-read-16-nov-2026-nzdt](../caching.md#what-the-cache-costs-and-how-big-it-gets-cloudflare-docs-read-16-nov-2026-nzdt)

## Decision

- **No storage charge and no storage quota.** Workers Cache has no separate pricing; there is no documented per-zone or per-account cache storage limit. [Workers Cache: Pricing](https://developers.cloudflare.com/workers/cache/#pricing)
- **Every request is billed, hit or miss.** With Workers Cache on, every request to the Site Worker counts at the standard request rate, **including cache hits, static-asset requests and service-binding calls** (normally free). CPU time is billed only on a miss or bypass. Workers Paid: 10M requests/month included, then US$0.30 per million; 30M CPU-ms included. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- **Eviction is LRU and not configurable.** Objects that aren't requested are evicted to make room; how long an object stays (retention) depends on its popularity and cache size, not on its TTL. The TTL only says how long a stored copy may be served without asking the Worker. [Retention vs freshness](https://developers.cloudflare.com/cache/concepts/retention-vs-freshness/)
- **Tiered by default**: a lower tier in each data centre that serves traffic plus a smaller upper tier that every lower tier asks on a miss. (The old Cache API, which we don't use, is per data centre and not tiered.) [Workers Cache: Tiered cache](https://developers.cloudflare.com/workers/cache/#tiered-cache)
- **Per Worker version**: each deploy starts cold, and the previous version's entries are never read again, so they age out by LRU. [Cache keys](https://developers.cloudflare.com/workers/cache/cache-keys/)
- **Size limit**: 512 MB per response (the Free-plan limit, applied to all Workers Cache responses at launch). A recipe page is a few KB. [Limitations](https://developers.cloudflare.com/workers/cache/limitations/)
- **So cache growth is not a cost risk.** Storage is free and self-limiting (LRU plus a fresh cache on every deploy). What costs money is request volume, which caching doesn't change, and misses (CPU plus a D1 read), which a longer TTL reduces.

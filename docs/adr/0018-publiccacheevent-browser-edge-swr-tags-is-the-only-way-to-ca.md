# `publicCache(event, { browser, edge, swr?, tags })` is the only way to cache

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#publiccacheevent--browser-edge-swr-tags--is-the-only-way-to-cache](../caching.md#publiccacheevent--browser-edge-swr-tags--is-the-only-way-to-cache)

## Decision

- Lives in `#lib/server/cache`. Throws unless the route is under `(static)` or `(site)` and the method is GET/HEAD.
- Integers only: `browser ≤ 3600`, `edge ≤ 31536000`, `swr ≤ 604800`, `browser ≤ edge`. 1–10 tags matching `^(recent|try-me|popular|popular-top|popular-[a-z0-9-]+|recipe-[0-9a-hjkmnp-tv-z]{26})$` (the `CacheTag` template-literal type). `popular*` tags remain for **v2** Popular ingredients only.
- Emits `Cache-Control: public, max-age=B`, `Cloudflare-CDN-Cache-Control: max-age=E[, stale-while-revalidate=S]` and `Cache-Tag`. **Never** `s-maxage` (it disables stale serving with SWR).

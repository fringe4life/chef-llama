# Workers Cache is on (hard rule)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#workers-cache-is-on-hard-rule](../caching.md#workers-cache-is-on-hard-rule)

## Decision

- Alchemy `Cloudflare.Website.SvelteKit` with `cache: { enabled: true }`. With Workers Cache on and no `Cache-Control`, responses are cached for about 2 h, and the cookie is **not** in the cache key. So the default must be **deny**.
- Default-deny hook (`hooks.server.ts`): any response not built by `publicCache` gets `private, no-store`, and `Cloudflare-CDN-Cache-Control` and `Cache-Tag` are stripped. On `(static)`/`(site)`, a `Set-Cookie` or `Vary: Cookie`/`Authorization` is a violation: dev throws; prod strips the header, sets no-store and logs `[cache-guard]`.
- The cache is cold on **each deploy** (per-version cache; nothing carries across versions). A zone purge does not clear Workers Cache.
- Do **not** use the old Cache API (adapter 8 dropped it).

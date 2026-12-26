# Cache / public-page rules

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#cache--public-page-rules](../lint.md#cache--public-page-rules)

## Decision

- `chef/no-raw-cache-headers`, `chef/public-route-purity`, `chef/public-csr-false`.
- Never: hand-write `Cache-Control`/`Cloudflare-CDN-Cache-Control`/`Cache-Tag`; import auth in public layouts; import `#lib/server/*` from `src/params.ts`.

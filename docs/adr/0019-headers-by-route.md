# Headers by route

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#headers-by-route](../caching.md#headers-by-route)

## Decision

| Surface | Cache |
|---|---|
| Prerendered `(static)` HTML | Static Assets default `public, max-age=0, must-revalidate` + ETag |
| Hashed assets | immutable, 1 year |
| `/recipes/[slug=slug]` canonical 200 (published) | browser 300, edge 2592000 (30 days), no `swr`, tag `recipe-{ulid}` |
| `/recipes/...` 301 (wrong or missing title) and unknown-suffix 404 | `private, no-store`, never `publicCache` (otherwise the heuristic caches every typo path for 1200 s / 180 s) |
| Deleted or unpublished / private recipe | 410 or owner-only / 404, no-store (tracked under `doc:product` / `doc:caching`) |
| `/recent` | **short cache:** browser 60, edge 300, swr 3600, tag `recent` (date-sorted D1 query; no cron snapshot) |
| `/` (Try me) | browser 60, edge 3600, swr 86400, tag `try-me` (static committed list; long edge OK) |
| `/sitemap-index.xml` | browser 60, edge 3600, swr 86400, tag `recent` (or static if only build-time sitemaps — see [seo.md](../seo.md#sitemaps)) |
| `/sitemap.xml`, `/llms.txt` | Static assets written at build (see [seo.md](../seo.md#sitemaps)) |
| Everything else (`(app)`, remotes, `/sign-in`, `/onboarding`) | `private, no-store` |

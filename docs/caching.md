# Caching and 0-JS public pages

> Settled decisions live in ADRs; this file links to them. Open items: GitHub issues labelled `doc:caching`. Index: [DECISIONS.md](./DECISIONS.md).

## Decided

### Workers Cache is on (hard rule)

- Settled in [ADR 0015](./adr/0015-workers-cache-is-on-hard-rule.md) (`2026-11-16`).

### What the cache costs and how big it gets (Cloudflare docs, read 16 Nov 2026 NZDT)

- Settled in [ADR 0016](./adr/0016-what-the-cache-costs-and-how-big-it-gets-cloudflare-docs-rea.md) (`2026-11-16`).

### Edge TTL for recipes

- Settled in [ADR 0017](./adr/0017-edge-ttl-for-recipes.md) (`2026-11-17`).

### `publicCache(event, { browser, edge, swr?, tags })` is the only way to cache

- Settled in [ADR 0018](./adr/0018-publiccacheevent-browser-edge-swr-tags-is-the-only-way-to-ca.md) (`2026-11-16`).

### Headers by route

- Settled in [ADR 0019](./adr/0019-headers-by-route.md) (`2026-11-16`).

### Public pages are 0-JS SvelteKit (ogygia dropped)

- Settled in [ADR 0020](./adr/0020-public-pages-are-0-js-sveltekit-ogygia-dropped.md) (`2026-11-16`).

### Cache purge route

- Settled in [ADR 0021](./adr/0021-cache-purge-route.md) (`2026-11-22`).

### Kit 3.2 param matchers

- Settled in [ADR 0022](./adr/0022-kit-32-param-matchers.md) (`2026-11-16`).

### SEO, robots.txt, sitemaps and llms.txt

- Settled in [ADR 0023](./adr/0023-seo-robotstxt-sitemaps-and-llmstxt.md) (`2026-11-17`).

### Guardrail layers (all v1)

- Settled in [ADR 0024](./adr/0024-guardrail-layers-all-v1.md) (`2026-11-16`).

### Save on the cached recipe page: a remote `form()` that posts to `/saved`

- Settled in [ADR 0025](./adr/0025-save-on-the-cached-recipe-page-a-remote-form-that-posts-to-s.md) (`2026-11-16`).

### Edge cases

- Settled in [ADR 0026](./adr/0026-edge-cases.md) (`2026-11-16`).

# Sitemaps

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#sitemaps](../seo.md#sitemaps)

## Decision

- **Build-time `sitemap.xml` plus an index; `robots.txt` lists the index:**
  - **`/sitemap.xml`, built at build time by svelte-sitemap** (Vite plugin in `vite.config.ts`). It lists the prerendered `(static)` pages it finds, plus `/` and `/recent` through its `additional` option (they are edge SSR, so it can't find them). Settings: `outDir: '.svelte-kit/cloudflare'`, `ignore: ['404.html']`. That is the folder Alchemy's SvelteKit adapter writes and uploads as static assets, and the plugin runs after the adapter, so the file ships as a static asset. Box-tested with Kit 3.2 and both adapter-cloudflare and Alchemy's own adapter (16 Nov 2026 NZDT).
  - **No `sitemap-popular.xml` in v1.** Do not list generated recipes (they stay `noindex`). Recent is a list page in `sitemap.xml`; individual recipes are not.
  - **`/sitemap-index.xml`, an edge route** that lists the sitemap(s) above.
- **`<lastmod>`:**
  - In `/sitemap-index.xml`, the `sitemap.xml` entry's `<lastmod>` is the **build time**.
  - Google uses `<lastmod>` only when it is "consistently and verifiably" accurate for the page itself ([Google: build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).
- svelte-sitemap always writes `sitemap.xml` (no file-name option), which is why the build-time file keeps that name.
- Account deletion removes that Cook's Generate rows; Recent listing updates via short cache / purge.

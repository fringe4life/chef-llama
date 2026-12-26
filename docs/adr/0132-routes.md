# Routes

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/product.md#routes](../product.md#routes)

## Decision

| Group | Routes | Notes |
|---|---|---|
| `(static)` | `/about` `/pricing` `/how-to` `/terms` `/privacy` `/llms.txt` | prerender, `csr=false` |
| `(site)` | `/` (**Try me** starter pantries + HTML links → `/pantry?i=`), `/recent` (**Recent** — date-sorted published recipes), `/recipes/[slug=slug]`, `/sitemap-index.xml` | edge SSR, `csr=false`, Workers Cache. Public list: [Recent](./0138-recent.md). v2 Popular: [v2.md](../v2.md). |
| — | `/sign-in`, `/api/auth/[...all]`, `robots.txt` | `/sitemap.xml` is a build-time static asset from svelte-sitemap, not a Kit route (see [seo.md](../seo.md#sitemaps)) |
| `(app)` | `/onboarding` `/pantry` `/saved` `/account` `/account/usage` `/account/packs` | signed in, `csr=true`, `private, no-store` |
- Folder layout: [folder-organisation.md](../folder-organisation.md).
- **No `/popular` in v1.** Counted Popular ingredients and typed `/popular/[type]` lists are **v2** only. Old Popular *recipe* ranking is dropped (impractical); **Recent** replaces it for the public list.

# What is indexed

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#what-is-indexed](../seo.md#what-is-indexed)

## Decision

| Route | Index | Notes |
|---|---|---|
| `/`, `/recent` | yes | Edge SSR + Workers Cache. `/` is Try me; `/recent` is published recipes ([product.md](../product.md#recent); [caching.md](../caching.md)) |
| `/about` `/pricing` `/how-to` `/terms` `/privacy` | yes | Prerendered `(static)` pages |
| `/recipes/[slug]` | **`noindex`** | Every generated recipe stays `noindex` by default. Listing on Recent does **not** flip robots. |
| `/pantry` `/saved` `/sign-in` `/onboarding` `/account` | no | Session pages: `noindex` and `robots.txt` Disallow where applicable |

- **Publish defaults** and public HTML: [product.md](../product.md#publish-and-privacy). Unpublished / private recipes are not on Recent.
- **`/recipes/[slug]` is never auth-gated for published rows:** gating would break link previews (Facebook's `facebookexternalhit`, Slack, iMessage fetch anonymously). Private / unpublished behaviour: `doc:product`.
- **`noindex` with a robots meta tag, not a `robots.txt` Disallow**, on recipe pages, so crawlers can fetch the page and see the `noindex`.
- **No weekly Popular purge / recipe robots flip in v1.** Cache tags: [caching.md](../caching.md#cache-purge-route). v2 Popular: [v2.md](../v2.md).
- Canonical recipe URLs: [data.md](../data.md#recipe-slugs). Uncached 301/404/410: [caching.md](../caching.md#headers-by-route).

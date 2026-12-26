# Head tags

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#head-tags](../seo.md#head-tags)

## Decision

- **Kit's own `<svelte:head>`**, with values from `load`, not from remote functions. **No SEO library:** not `svelte-seo` (its 2.0 tests pin Kit 2, and its JSON-LD support would go unused), not `svelte-meta-tags`.
- **Open Graph is hand-rolled** in `<svelte:head>`:
  - `og:url` is the **undecorated** canonical URL (no tracking or share query);
  - no per-recipe image in v1, no `workers-og` / `sveltekit-og` WASM on the Site Worker, and no unlisted share tokens (a second URL space that unfurlers would still need public HTML for).
- **`og:image` is one static PNG**, the same on every page, rendered from the meal SVG (the SVG stays the source artwork):
  - 1200 × 630, well under 600 KB (a box test rendered a simple meal SVG to a 22 KB PNG with `@resvg/resvg-js`);
  - absolute `https://` URL, with `og:image:type` `image/png`, `og:image:width`, `og:image:height` and `og:image:alt`;
  - **made by a script and committed**: `scripts/og-image.mjs` renders `static/og-meal.svg` to `static/og-meal-v{N}.png` with `@resvg/resvg-js` (an exact-pinned devDependency, run locally, never in the deploy build). The PNG is committed;
  - **versioned file name**: bump `N` whenever the artwork changes (old files stay, so old shares keep their image), because Facebook, Slack and others cache images by URL. `<svelte:head>` reads the current name from one constant in `#lib`.
  - **Why not SVG:** X's card docs say SVG is not supported; Facebook's `og:image:type` allows only JPEG, GIF or PNG; LinkedIn lists JPG, PNG or GIF; Discord lists PNG, GIF, JPEG, WebP and AVIF. Slack has no format list and showed a grey placeholder for an SVG in a published test. PNG is the one format every platform that documents formats accepts.
- **No structured data (JSON-LD) in v1.** Recipe rich results want a real dish photo, and there isn't one.
- `<html lang="en-NZ">`. URLs are unprefixed: no `/en` or `/nz` segment.

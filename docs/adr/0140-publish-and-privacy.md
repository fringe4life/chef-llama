# Publish and privacy

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/product.md#publish-and-privacy](../product.md#publish-and-privacy)

## Decision

- **Free-tier** recipes are **published to Recent by default** (eligible after moderation / quality gates).
- **Paid** Cooks (Credits / packs) may **opt out** so a recipe stays **private** (not listed on Recent; not fetchable as a public brochure page for anonymous visitors — exact private URL behaviour Open).
- Explain publish defaults clearly on **`/onboarding`** and on cook / pantry pages.
- **Public page content:** recipe title, ingredients, steps, time, servings, kcal as on the Recipe JSON — **never** the Cook’s profile, Diet name, diet flags, avoid list, or medical diets.
- SEO / indexing of individual recipes stays `noindex` by default ([seo.md](../seo.md)); Recent itself is indexable.

# Kit 3.2 param matchers

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#kit-32-param-matchers](../caching.md#kit-32-param-matchers)

## Decision

- A single `src/params.ts` using `defineParams` from `@sveltejs/kit/params`, with Valibot schemas from `#lib/schemas/*` and the brands `RecipeSlug`, `RecipeId`, `UserId`, and `DietId`. Matchers run on the server **and** in the browser, so they never import `#lib/server/*`. A matcher miss is a 404 before load (no-store via the hook). No `src/id-patterns.ts`. Mirrors dollar-holler `src/params.ts` + `#lib/schemas/cursor-id.ts`. See [data.md](../data.md#brands-enter-by-a-guard).

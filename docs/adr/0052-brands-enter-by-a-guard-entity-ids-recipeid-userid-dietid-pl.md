# Brands enter by a guard (entity IDs `RecipeId` / `UserId` / `DietId`, plus `RecipeSlug`)

- Status: Accepted
- Date: 2026-12-13
- Topic: [docs/data.md#brands-enter-by-a-guard](../data.md#brands-enter-by-a-guard)

## Decision

- Four Valibot brands are named: **`RecipeId`**, **`UserId`**, **`DietId`** (each validating lowercase Crockford ULID `[0-9a-hjkmnp-tv-z]{26}` with distinct Valibot brand tags so entity IDs cannot be swapped) and **`RecipeSlug`**. Their schemas live in `#lib/schemas/*`, and `src/params.ts` uses them through `defineParams` (see [caching.md](../caching.md#kit-32-param-matchers)). There is no single `Ulid` brand.
- **A brand enters a value only through its schema.** A guard is the schema run with a matcher, `parse`, `safeParse`, or `is`. **No cast to a brand exists anywhere**: `value as RecipeId`, `as unknown as UserId`, and `<DietId>value` are erased at runtime, so they assert a check nobody ran, and the value then crosses every other module branded on the strength of it. A `toRecipeId` that returns its argument is a comment wearing a type.
- A schema that carries a brand must be able to fail. A brand after a bare `string()` checks nothing.
- **Mints check their own output.** `newId()` / per-entity ID mints and the recipe slug builder produce branded values by passing their output through the same schema, never by casting it. The ULID regex is lowercase-only because `newId()` lowercases.
- Guard failures land in the decided lanes: matcher miss → 404 before load; non-canonical slug → 301; unknown → 404; deleted → 410; remote-function args → validation error. Never a 500.
- Serialization erases a brand. A remote-function arg, `form()` field, Queue message, DO RPC argument, or JSON body is parsed again where it is received.
- A validator may run in the browser; `src/params.ts` and client files still never import `#lib/server/*`.
- Enforcement: the local ESLint rule `chef/no-brand-cast` (see [lint.md](../lint.md)), landing with the app scaffold.

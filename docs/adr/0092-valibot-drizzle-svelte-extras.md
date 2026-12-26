# Valibot, Drizzle, Svelte extras

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#valibot-drizzle-svelte-extras](../lint.md#valibot-drizzle-svelte-extras)

## Decision

- `eslint-plugin-valibot` **recommended** at `error`.
- `chef/no-brand-cast` (`error`, **restricted**, landing with the app scaffold): flags `x as T` and `<T>x` asserting `RecipeId`, `UserId`, `DietId`, or `RecipeSlug` (including aliases of those names), plus `as unknown as`, unions, arrays, and `.svelte` `<script lang="ts">`. RuleTester cases per [tests.md](../tests.md#lint-tests), including `type Id = RecipeId; x as Id`. Brands enter only through a schema; see [data.md](../data.md#brands-enter-by-a-guard).
- `eslint-plugin-drizzle` `enforce-delete-with-where` + `enforce-update-with-where` at `error` with `drizzleObjectName`.
- Svelte extras:
  - `svelte/block-lang` (`script: ['ts']`)
  - component `<style>` blocks are **banned** with `no-restricted-syntax` on the `SvelteStyleElement` selector, scoped to `**/*.svelte`. StyleX and the global theme file own all CSS (see [theme.md](../theme.md#native-overlays)). `block-lang`'s `style: [null]` alone does not ban the block (box-tested 16 Nov 2026: it passes a plain `<style>`; the selector rule fails it).
  - `button-has-type`
  - `no-add-event-listener`
  - `no-top-level-browser-globals`
  - `no-inline-styles`

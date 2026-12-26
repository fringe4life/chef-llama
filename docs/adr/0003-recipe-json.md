# Recipe JSON

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ai.md#recipe-json](../ai.md#recipe-json)

## Decision

- JSON + Valibot. A decode failure → tagged error, no Recipe row, and the Credit hold is **released**. Do not import `effect/Schema` on Generate.
- `kind: "plain" | "swap"` (a tagged union, not optional-key soup).
- Fields: `title` ≤80, `minutes`, `servings`, `kcal`, `kcal_over` (boolean: over the Diet or this run's kcal cap; it is **not** token overflow), `have` ≤16, `need` ≤2 (Staples only), `steps` 6–8, `flags` (≤8, omitted when empty).
- **Publish gates** (moderation / quality) run after a valid decode before a row is listed on Recent — see [product.md](../product.md#moderation-approach). Public HTML never includes Diet / avoid-list / profile fields.
- `swaps: { from, to }[]` is a sibling of `steps`, present **only** on `kind: "swap"`, where it must be non-empty. `kind: "plain"` has **no** `swaps` key (never an empty array). The prompt includes swaps only when a swap happened.
- `have` lists the replacement (`to`), never the forbidden chip. The UI lists swaps above the method and highlights them.
- **Avoid list always wins.** Matching, Swap, and this-run rules: [product.md](../product.md#diet).
- A Diet is not a `kind`; Diet restrictions show up as `flags`, skill, method/devices, and swaps (see [data.md](../data.md#diet-lives-in-a-durable-object)). Each Recipe records which Diet it was cooked for.

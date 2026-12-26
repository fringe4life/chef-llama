# Diet lives in a Durable Object

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#diet-lives-in-a-durable-object](../data.md#diet-lives-in-a-durable-object)

## Decision

- "Diet" is the canonical term (not Kitchen, not Profile, which collides with auth, and not Pantry prefs, since Pantry is the chips).
- Per-user **Diet** SQLite DO, `getByName(userId)`. It holds the Diet rows (name, flags, avoid list, **user-chosen staples**, default kcal, servings, **skill**, **method**, optional **devices**) and `active_diet_id`. There is **no** D1 `kitchens`/`diets` table and **no** `cooks.active_diet_id`. Diet is not on the Credit DO.
- Generate calls `getActive()` and reads one row; it never refetches a whole profile list.
- **v1 supports multiple Diets.** UX, onboarding, and switcher: [product.md](../product.md#diet). The site itself stays public.
- **Skill** (three levels) and **method / devices** are v1 Diet columns; this-run toggles may override them for one Generate. Prompt effect: [ai.md](../ai.md#prompt).
- **Avoid list wins over pantry chips.** Matching, Swap, labels, and this-run rules: [product.md](../product.md#diet). Recipe JSON: [ai.md](../ai.md#recipe-json).
- **Staples** are stored on the Diet. Product rules and UI: [product.md](../product.md#staples). The prompt lists each ingredient once.
- Each Recipe row records `diet_id` in `RECIPES_DB`. Public HTML: [product.md](../product.md#publish-and-privacy).
- The Fallow module is `src/features/diet/`. (Multi-Diet was parked as v2; **superseded 21 Nov 2026** — see [product.md](../product.md#diet); the old park note remains in [v2.md](../v2.md).)

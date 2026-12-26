# Chef Llama

Language for the cooking product. Chef Llama is the product, GitHub repo, UI name, logo, and wordmark. The cook is still called Llama.

## Language

**Chef Llama**:
The product Cooks see: name, logo, and wordmark. The cook persona is Llama even when the model is Granite.
_Avoid_: Larder as the product or chrome, Chef Lamma, the Cook, LLM, bot, Granite as the UI name

**Larder**:
Retired working name. Do not use for the product, repo, or chrome.
_Avoid_: treating Larder as what Cooks see

**Cook**:
A solo home cook feeding about one to four people from what is already on hand.
_Avoid_: User, customer, chef (the person is not Llama), account

**Pantry**:
The Cook’s current list of on-hand Chips for one Generate. Chip minimum: [product.md](./product.md#job).
_Avoid_: Fridge, cupboard, inventory, shopping list

**Chip**:
One canonical pantry ingredient. May carry `cooked: true` when already cooked; uncooked Chips omit the flag. Canonical IDs / NZ names / aliases / intrinsic flags / parent links live in the pantry seed (`data/ingredients/`).
_Avoid_: token, tag, leftover as the Chip’s name

**Already-cooked**:
A Chip flag for food that is already cooked (leftover rice, cooked chicken). Leftover rice is `{ "name": "rice", "cooked": true }`. It changes the Recipe method and must be highlighted.
_Avoid_: Staple, Swap, leftover as a Recipe kind, a `cooked` boolean on uncooked Chips

**Staple**:
An ingredient the Cook always has on hand. Product rules (tick, `need`, minimum, dedupe): [product.md](./product.md#staples).
_Avoid_: Fixed app staple list (water/salt/pepper/oil/butter as product truth), counting staples toward the chip minimum, optional extra, shopping item, garnish, milk (when dairy is excluded), treating customise as an unbounded shopping list

**Avoid list**:
Ingredients and selectable **group chips** (`dairy`, `wheat`) the Cook will not eat. Matching and Swap: [product.md](./product.md#diet).
_Avoid_: curated allergen codes on pantry rows, medical allergen DB claims, treating group chips as ingredient slugs

**Diet**:
One named set of saved defaults for Generate. Fields, the eight Dietary requirements, avoid list, this-run toggles, multi-Diet, and `diet_id`: [product.md](./product.md#diet). Storage: [data.md](./data.md#diet-lives-in-a-durable-object). Max time is not a Diet field.
_Avoid_: Kitchen, Profile, Pantry prefs, account settings, Better Auth user metadata, "chips override Diet", first-run Diet dialog on `/pantry`

**Skill**:
A v1 Diet field with three levels, plus a this-run toggle. It steers technique choice, step detail, parallel steps, and time estimates in Generate.
_Avoid_: difficulty as a Recipe kind, free-text skill, hiding skill only in the prompt with no Diet field

**Method / devices**:
Diet cooking gear. Schema: [data.md](./data.md#query-layer-and-validation). Product intent: [product.md](./product.md#diet). Labels: [icons.md](./icons.md#the-eight-cooking-methods).
_Avoid_: free-text appliances, treating devices as the only method field, inventing gear outside the picklist

**Swap**:
A Chip Llama replaces because it conflicts with the Cook’s **avoid list** (always) or remaining diet-flag constraints after this-run toggles. Matching: [product.md](./product.md#diet). Recorded only on `kind: "swap"` as `{ from, to }[]` ([ai.md](./ai.md#recipe-json)).
_Avoid_: Ignore, tell, required empty swaps array, BaseRecipe vs DietRecipe types, treating avoid-list conflicts as optional

**kind**:
Discriminant on the Recipe: `"plain"` or `"swap"`. Diet is not a kind. kcal miss is not a kind.
_Avoid_: `_tag`, DietRecipe, OverRecipe, `kind: "over"`

**kcal_over**:
True when estimated kcal per serving exceeds the active Diet or this-run kcal cap. Not token overflow.
_Avoid_: `over`, over budget, over tokens, over time

**Recipe**:
One cookable dish for tonight that fits the Pantry (and constraints on that run). Publish, privacy, and public HTML: [product.md](./product.md#publish-and-privacy).
_Avoid_: Meal plan, candidate set, post, feed item, markdown blob, “every Generate is always public with no opt-out”

**Saved**:
The Cook’s private list of Recipe ids they kept (per-user Saved DO). Not a copy of the Recipe, not Recent, not a D1 saves list.
_Avoid_: bookmark blob, dual-write of the list, D1 saves table, conflating Saved with publish/opt-out

**Site**:
Public marketing pages. Brochure, not the cooking loop.
_Avoid_: Landing (for the whole Site), home (for the Pantry), Site composer

**Credit**:
One prepaid Generate on a signed-in Cook after the operator Neuron gift is exhausted. Not granted on signup. Charge is **hold, then settle or release** — not debit-before-AI.
_Avoid_: Neuron, Clerk Billing credit, Clerk account credit, Guest try, signup bonus, debit-before-AI

**Cancel**:
The Cook leaves (or stops) Generate before a valid Recipe exists. Refunds Credit / the gift slot only when inference actually stops. Not a Stripe Pack refund. Not a Neuron rebate.
_Avoid_: GPU kill, Neuron refund, abort, resume-on-reconnect

**Pack**:
A one-shot hosted Checkout SKU, priced in NZD, that adds Credits. v1: NZ$8 / $16 / $32 → 20 / 50 / 120 Credits.
_Avoid_: Subscription, Clerk plan, Neuron top-up, USD pack, intl storefront

**Scale**:
On a Recipe detail page, change the person count without a new Generate. Servings and kcal total convert; minutes and steps stay; have/need names do not multiply.
_Avoid_: second Generate, spice-law in the model, scaling cook time

**Onboarding**:
Signed-in `(app)` route **`/onboarding`**. First-run flow: [product.md](./product.md#onboarding).
_Avoid_: onboarding dialog, welcome modal as the only first-run path

**Recent**:
Public `(site)` route **`/recent`**. Behaviour: [product.md](./product.md#recent).
_Avoid_: Popular, HN gravity, view/save ranking, weekly snapshot cron, listing private or unpublished recipes

**Try me**:
Curated starter pantries on **`/`** in v1. Lists and tap behaviour: [product.md](./product.md#try-me).
_Avoid_: treating Try me as Recent, Popular recipes, live ingredient ranking in v1, inventing stats or unsupported NZ foods

**Popular** / **Popular ingredients** (v2):
v2 counted pantry combinations. Spec: [v2.md](./v2.md). v1 public list is **Recent**; brochure seeds are **Try me**.
_Avoid_: treating counted Popular as a v1 surface, HN gravity, view-count or save-count recipe ranking, ogygia island, per-save rebuild, ranking private documents

**Tool**:
A page tool that calls the same command as a Pantry control (`add_ingredients`, `remove_ingredients`, `make_recipe`, `topup`).
_Avoid_: Hidden API, second product, Llama tool-calling

# Try me

- Status: Accepted
- Date: 2026-11-22
- Topic: [docs/product.md#try-me](../product.md#try-me)

## Decision

- Curated starter pantries on **`/`** so a Cook can tap once, land on `/pantry` with chips prefilled, and still **Generate with their own Diet**. Complementary to Recent (Recent lists published recipes; Try me seeds pantries).
- **Four meals**, one each for **breakfast**, **lunch**, **dinner**, and **dessert**. Each meal has **three tiered chip sets** — **common**, **moderately common**, and **uncommon** — each 3–5 chips (same `/pantry?i=` seed shape as before). Min chips on Generate stays **≥3 non-staple** (staples do not count).
- **Static committed list** in the repo — no Generate counting, no canonical-ID ranking, no weekly cron, no KV snapshot. Chip strings below are display labels; canonical IDs / intrinsic flags / parent links come from the pantry seed when wired. Avoid-list matches still **swap conflicting pantry chips** as usual (see [Diet](./0137-diet.md)).
- **Common** (Coinnich-approved; default brochure seed):

  | Meal | Dish | Chips | Source |
  |---|---|---|---|
  | Breakfast | scrambled eggs | eggs, bacon, mushrooms, tomatoes | [NZ Eggs — Kiwis in a scramble over eggs](https://eggs.org.nz/kiwis-in-a-scramble-over-eggs/) (scrambled #1 breakfast) |
  | Lunch | mince & cheese pie | beef mince, cheese, puff pastry, onion | [Z Energy pie data via Supermarket News](https://supermarketnews.co.nz/c-store/z-energy-weighs-in-on-mince-vs-steak-pie-debate/) (mince & cheese / steak & cheese lead) |
  | Dinner | roast lamb | lamb, kumara, potatoes, broccoli | [Retail Meat NZ Christmas survey 2025](https://www.rmnz.co.nz/news/2025/12/8/lamb-takes-out-ham-this-christmas) (lamb hero; potatoes / kumara / broccoli among top sides) |
  | Dessert | pavlova | eggs, cream, kiwifruit, strawberries | NZ Eggs dessert #1 pavlova; classic topping fruit ([eggs.org.nz pavlova](https://eggs.org.nz/recipes/pavlova/); RMNZ survey: pavlova 71% favourite dessert) |

- **Moderately common** (everyday NZ supermarket ingredients; 3–5 chips; avoid heavy chip reuse across sets):

  | Meal | Dish | Chips | Source |
  |---|---|---|---|
  | Breakfast | porridge | oats, milk, apple, yoghurt | [Diabetes NZ breakfast guidance](https://www.diabetes.org.nz/blog/2018/5/30/whats-for-breakfast-p644a); [KidsHealth NZ](https://www.kidshealth.org.nz/healthy-eating/healthy-snack-meal-ideas-for-children-young-people) (porridge + milk + fruit) |
  | Lunch | ham sandwich | ham, bread, lettuce, mayonnaise | Everyday NZ deli / supermarket lunch (e.g. FreshChoice ham / salad sandwich listings) |
  | Dinner | roast chicken | chicken, carrots, peas, pumpkin | [newzealand.com favourite foods](https://www.newzealand.com/nz/feature/favourite-new-zealand-foods/) (chicken in hāngī / BBQ); RMNZ sides include carrots and peas; pumpkin a hāngī staple |
  | Dessert | banana cake | banana, flour, butter, sugar | [Edmonds Cooking — banana cake](https://edmondscooking.co.nz/recipes/cakes/banana-cake) (classic Kiwi cookery-book cake) |

- **Uncommon** (still recognisably Kiwi / NZ-available, less everyday; pick ingredients sources support — pāua, feijoa, whitebait, kawakawa, horopito):

  | Meal | Dish | Chips | Source |
  |---|---|---|---|
  | Breakfast | whitebait fritters | whitebait, flour, egg | [Edmonds — whitebait fritters](https://edmondscooking.co.nz/recipes/fritters/whitebait-fritters); [newzealand.com — īnanga / whitebait](https://www.newzealand.com/nz/feature/traditional-maori-foods/) |
  | Lunch | pāua fritters | paua, flour, spring onion, parsley | [NZ Woman's Weekly Food — pāua fritters](https://www.nzwomansweeklyfood.co.nz/recipe/lunch/paua-fritters-2085/); [Te Pā Tū — kai moana](https://te-pa-tu.com/our-stories/traditional-foods-used-in-maori-culture/) |
  | Dinner | pan-fried fish with native herbs | tarakihi, kawakawa, horopito, lemon | Fish & chips fish (tarakihi) is common takeaway; **kawakawa** / **horopito** as seasoning ([Te Pā Tū herbs](https://te-pa-tu.com/our-stories/traditional-foods-used-in-maori-culture/); [newzealand.com kawakawa](https://www.newzealand.com/nz/feature/traditional-maori-foods/)) |
  | Dessert | feijoa & passionfruit | feijoa, passionfruit, yoghurt | [NZ Feijoa Growers recipes](https://www.feijoa.org.nz/feijoa-recipes); passionfruit a classic NZ pav / summer fruit pairing |

- Shape sketch (tiers explicit; strings are labels until canonical IDs land):

  ```ts
  export const tryMe = {
    breakfast: {
      common: ['eggs', 'bacon', 'mushrooms', 'tomatoes'], // scrambled eggs
      moderatelyCommon: ['oats', 'milk', 'apple', 'yoghurt'], // porridge
      uncommon: ['whitebait', 'flour', 'egg'], // whitebait fritters
    },
    lunch: {
      common: ['beef mince', 'cheese', 'puff pastry', 'onion'], // mince & cheese pie
      moderatelyCommon: ['ham', 'bread', 'lettuce', 'mayonnaise'], // ham sandwich
      uncommon: ['paua', 'flour', 'spring onion', 'parsley'], // pāua fritters
    },
    dinner: {
      common: ['lamb', 'kumara', 'potatoes', 'broccoli'], // roast lamb
      moderatelyCommon: ['chicken', 'carrots', 'peas', 'pumpkin'], // roast chicken
      uncommon: ['tarakihi', 'kawakawa', 'horopito', 'lemon'], // fish + native herbs
    },
    dessert: {
      common: ['eggs', 'cream', 'kiwifruit', 'strawberries'], // pavlova
      moderatelyCommon: ['banana', 'flour', 'butter', 'sugar'], // banana cake
      uncommon: ['feijoa', 'passionfruit', 'yoghurt'], // feijoa & passionfruit
    },
  } as const
  ```

- Surfaces: `/` shows the Try me section. Cards are **SSR HTML**, not an island.

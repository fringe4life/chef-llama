# Where they are used

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#where-they-are-used](../icons.md#where-they-are-used)

## Decision

- `/pantry`, the devices field for **this cook**: all eight, 40 px marks in 92 px tiles, states on. Selection is three ranked choices and the first is the primary method. The tile, its wash and its pocket are one control shared with the Diet requirements bank ([design.md § Selection controls](../design.md#selection-controls)).
- Onboarding's Kitchen step, and any field that asks what the Cook has: the same eight tiles, but the pocket holds a **tick** and there is no cap. Owned devices are that uncapped list; the numeral and the three-method cap belong only to the field that ranks methods for a cook. Board: `onboarding.canvas#var_kitchen3`.
- Recipe page and recipe card: the single chosen method as an inline mark, 16 or 20 px, no states. Which size: `doc:icons`.

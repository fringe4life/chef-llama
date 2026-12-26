# The state badge: cooked and left out

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#the-state-badge-cooked-and-left-out](../icons.md#the-state-badge-cooked-and-left-out)

## Decision

- **Two badges, one geometry, and neither is a word.** A 24 × 18 slug at the 2 px corner carrying a 12 px mark: `cooked` is `--primary` with `--primary-foreground` ink, `left out` is a `--card` ground tinted 15% `--destructive` behind a 38% border, in 78% destructive ink. Both sit inside a chip after its name. The glyph is `aria-hidden` so it is never the accessible name; the chip still names `cooked` or `left out` in its accessible name or description — including on a descriptive chip that has no checkbox. A checkbox, when present, is selection only and does not stand in for those words.
- **The slug is learned once, in context.** On first sight a 12 px flame can read as chilli, or as "this needs heat", so the working screen prints the words beside it once: the pantry's chip well ends in a one-line key (`already cooked`, `left out`), and the Try it step pairs `already cooked` with the slug. After that the pictogram is the whole telling — tapping the chip flips `uncooked` ↔ `cooked` in one press (`aria-pressed`), and the chip's accessible name says the state in words. It also makes a wrong mark cost one press. Boards: `pantry.canvas#var_3dae9c660aaf`, `onboarding.canvas#var_tryit`.
- **Gold is heat, so `cooked` is gold.** The three codes set out above already answer this: gold is contents or heat, green is raw, steam is an opening. An ingredient that has been cooked has had heat, so it takes gold; a raw one takes nothing at all, and the absence is the message, exactly as the no-cook glyph carries its meaning by having no gold and no steam.
- **The mark is a flame at 12 px, not a three-layer glyph.** The device marks are drawn on a 24-unit grid so a part can move; a badge never moves, so it is one filled path on a 12-unit grid with no tendril layer and no states of its own. It is the only mark in the set that is a silhouette rather than a line, which is what lets it survive being 12 px.
- **Four cuts were drawn and three dropped** (`onboarding.canvas#var_badgetest`): the two-arc steam pair read as a quotation mark, one arc read as a stray slash, a pan read as a cup and blurred with the stove-top method mark it would have shared a file with, and the earlier 1.6-stroke pair at 11 px read as `≈`. The flame was the only cut that said heat on its own.
- **A slash for `left out`, and an outline rather than a fill.** The chip's own removal affordance is a cross in its corner; the badge marks the reason, not the action, so it takes a single slash — and an exclusion is not a fact, so it stays outlined where `cooked` is solid.

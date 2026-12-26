# Credit packs on the page: the gauge rail

- Status: Accepted
- Date: 2026-12-13
- Topic: [docs/payments.md#credit-packs-on-the-page](../payments.md#credit-packs-on-the-page)

## Decision

- **The gauge rail is the pack layout.** Four cards in one row, one per pack, each with a rail down its leading edge whose fill is the **square root** of that pack's Credit count against the 120 pack — `0.29`, `0.41`, `0.65` and `1`. Square root and not the count itself: a linear fill would put the 10-Credit rail at a twelfth of the height, where it reads as an empty slot, while the root keeps the smallest pack visible at the base and the 120 still sits full. The rail carries the count in `mono`; the price is the card's largest figure, with the per-Credit rate beneath it as the number that decides the purchase rather than a footnote.
- **The rate follows the locked packs, and is not a second price list.** NZ$8 / NZ$16 / NZ$32 at 20 / 50 / 120 Credits is NZ$0.40 / NZ$0.32 / NZ$0.27 per Credit (see [Stripe](./0110-stripe.md)); the cards print what the Prices already say.
- **Two flags, and only where they are true.** `Best rate` on the 120 pack, `Starter, once only` on the starter card. That card is drawn at the proposed NZ$4 / 10 Credits — the layout carries a starter slot, while its terms are tracked under `doc:payments`.
- **It is the landing sheet's own row, not a board arrangement.** All four palette sheets carry the same four cards at the same prices, Credit counts and per-Credit rates ([landing.canvas](../../.kombai/canvas/landing.canvas)), so the layout is already in front of the palette decision and does not wait on it.
- **Board:** `.kombai/canvas/pricing.canvas#var_94287c4604fe`. The column rail `#var_330ed00dc20f` — the same fill read in a wider column across a two-by-two grid — is kept beside it as the alternative while the landing sheets are reviewed. The provision ledger (`var_812644847b35`), counter scale (`var_a1fee29fda35`), shelf of jars (`var_6a63f9f9cac2`) and stub rail (`var_f2862ce56ea6`) are retired, and kept as HTML in `.kombai/canvas/archive/`.

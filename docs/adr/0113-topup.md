# Topup

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/payments.md#topup](../payments.md#topup)

## Decision

- When Credits run out, a **dialog** offers the three packs and goes to Checkout, with the pantry kept in `sessionStorage`. No `/topup` page.
- Feature-detect before creating the Checkout Session (purchase is the only place we warn about an old browser; never UA-parse):
  - `CSS.supports('color', 'light-dark(red, blue)')`
  - `'showModal' in HTMLDialogElement.prototype`
  - `'popover' in HTMLElement.prototype`
  - `'sessionStorage' in window` (pantry restore)
- A failed detect creates **no Session** and shows: "This browser is too old for Chef Llama. Update Chrome, Safari, or Firefox, then buy Credits."
- Not gated: customizable select (`appearance: base-select`); packs are three buttons. Stripe.js browser support is irrelevant (no Stripe.js).
- The gate is a **living list**: add a check when a feature becomes load-bearing for a page that cannot degrade; remove one when it stops discriminating; prefer degradation to refusal; re-verify browser-support citations against MDN BCD after about 6 months.
- `noscript` in `src/app.html`: "JavaScript is off. You can still read this page. Cooking, signing in, and buying Credits need JavaScript."

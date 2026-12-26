# Free-cook status

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/payments.md#free-cook-status](../payments.md#free-cook-status)

## Decision

- Two things, not one figure: **availability** (a boolean: is free cooking being given out right now?) and **the user's own count** (`3 − cooksToday`). No shared remaining figure is exposed in the API or copy.
- Read: `GET /free-cooks` → `{ available, resetsAt }`, unauthenticated with nothing user-specific, cached 30–60 s in Workers Cache. The personal count rides on the Credit DO read the account page already makes.
- Write: the pool DO claims a unit conditionally and atomically (`UPDATE … WHERE used < cap RETURNING used`) in the same transaction as the idempotency key; an empty result means the claim lost.
- **The cached boolean is display only** and never authorizes a charge. On a lost claim, show "free allowance unavailable" and let the user explicitly choose to spend a Credit.
- UI states: Available (**3** left today + 3-slot meter, `Cook free`), Few left (**1** left, `Cook free`), None ("No free cooks today", `Cook`), Lookup failed ("Couldn't check", `Try again` only, no cook action). Each shows the reset time: 00:00 UTC in the visitor's local time. No backend vocabulary in copy.
- Free cooks and pack Credits are separate allowances: a free cook never debits Credits, and buying a pack never changes the boolean.

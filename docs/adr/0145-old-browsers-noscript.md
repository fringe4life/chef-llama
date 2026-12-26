# Old browsers / noscript

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/product.md#old-browsers--noscript](../product.md#old-browsers--noscript)

## Decision

- Public pages work with 0 JS. Cooking, sign-in and buying need JS. A `noscript` notice in `app.html`.
- Living feature-detect (`light-dark`, `showModal`, `popover`, `sessionStorage`) before a Checkout Session (see [payments.md](../payments.md)).

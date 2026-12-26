# Stripe

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/payments.md#stripe](../payments.md#stripe)

## Decision

- Stripe with Chef Llama as merchant of record, **hosted Checkout** on the Jobs Worker, **`currency: nzd`**. No Stripe.js, no international storefront, no Customer Portal, no subscriptions. Webhook → Credit DO.
- Rejected: Polar, Paddle, Lemon Squeezy, Clerk Billing, Stripe Managed Payments.
- Packs are **locked**: NZ$8 / NZ$16 / NZ$32 → **20 / 50 / 120 Credits**. One Dashboard Product named **"Chef Llama Packs"** with three one-time NZD Prices, `lookup_key` `pack_a` / `pack_b` / `pack_c`. No `price_data`.
- Fees: 2.65% + NZ$0.30 domestic. Workers Paid US$5 ≈ NZ$8.79/mo.
- Webhook: served on the production Custom Domain `https://chefllama.nz/<stripe-webhook-path>` so WAF rule W1 applies; signature verified and idempotent on `event.id` (see [security.md](../security.md#stripe-webhook-delivery)).

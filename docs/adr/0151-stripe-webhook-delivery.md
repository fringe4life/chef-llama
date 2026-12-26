# Stripe webhook delivery

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#stripe-webhook-delivery](../security.md#stripe-webhook-delivery)

## Decision

- Served on a proxied **Custom Domain in this zone** over `https://`, never `workers.dev` (Browser Integrity Check always runs there and cannot be skipped).
- Stripe retries live deliveries for up to three days and treats 3xx as failure. Signature verification stays mandatory in the Worker; the WAF IP list is an extra gate. Re-check https://docs.stripe.com/ips at implementation and subscribe to Stripe's API announce list (seven days' notice of IP changes).
- Never attach the binding to the webhook route. Leave Bot Fight Mode and Under Attack Mode off.

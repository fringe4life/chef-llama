# Security: rate limiting, WAF, zone hardening, secrets, supply chain

> Settled decisions live in ADRs; this file links to them. Open items: GitHub issues labelled `doc:security`. Numbers marked "unverified" are starting points, not load-tested.

## Decided

### Baseline

- Settled in [ADR 0149](./adr/0149-baseline.md) (`2026-11-16`).

### Rate limiting

- Settled in [ADR 0150](./adr/0150-rate-limiting.md) (`2026-11-16`).

### Stripe webhook delivery

- Settled in [ADR 0151](./adr/0151-stripe-webhook-delivery.md) (`2026-11-16`).

### Zone hardening (Free plan)

- Settled in [ADR 0152](./adr/0152-zone-hardening-free-plan.md) (`2026-11-16`).

### Session IP is hashed

- Settled in [ADR 0153](./adr/0153-session-ip-is-hashed.md) (`2026-11-16`).

### Secrets and environment variables

- Settled in [ADR 0154](./adr/0154-secrets-and-environment-variables.md) (`2026-11-16`, `2026-12-26`).

### Lint-enforced security

- Settled in [ADR 0155](./adr/0155-lint-enforced-security.md) (`2026-11-16`).

## Open

- Infisical Machine Identity (Universal Auth locally, GitHub Actions OIDC) is
  not created in this repo.
- `APP_ENV=preview` Infisical slug: per-PR environment vs one shared `preview`.
- Rotation owner for Infisical-managed secrets and preview service tokens.
- How bots obtain Infisical-managed values.
- Inactive-token cleanup.

Track these on [issue 127](https://github.com/fringe4life/chef-llama/issues/127).

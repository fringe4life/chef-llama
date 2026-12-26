# Baseline

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#baseline](../security.md#baseline)

## Decision

- Bot Fight Mode **off** (Free plan). It cannot be skipped for the Stripe webhook.
- Login gate: Generate requires a session; no anonymous inference (see [auth.md](../auth.md)).
- Daily free-cook claims are exact on the **pool DO**. A failed free-cook lookup must not authorize a cook. Reset at 00:00 UTC.
- Public pages never import auth and never send `Set-Cookie` / `Vary: Cookie` (see [caching.md](../caching.md)).
- CI without secrets: lint, Fallow and typecheck jobs get no secrets. Actions are SHA-pinned (`actions.lock`), checked by zizmor + actionlint, with least-privilege `permissions` (see [ci.md](../ci.md)).
- Saver identity in the save ledger: `HMAC(secret, userId)`.
- The repo is public now and goes private when coding starts.

# Secrets and environment variables

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#secrets-and-environment-variables](../security.md#secrets-and-environment-variables)

## Decision

- **Infisical** holds every value (production, preview, local). CI deploy jobs use Infisical OIDC (`id-token: write`). Alchemy passes secrets to the Worker as `Config.Redacted`. Never D1 plaintext for BYO keys (v2, `BYO_WRAP_KEY`).
- **Varlock** sits alongside Infisical as the schema, loader and validator (decided). How it fits next to SvelteKit 3's `defineEnvVars`: `doc:security`.

# Secrets manager: Infisical

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ops.md#decided](../ops.md#decided)

## Decision

- **Secrets manager: Infisical**, with Varlock as schema and loader (see [security.md](../security.md#secrets-and-environment-variables)). CI deploy jobs use Infisical OIDC. It holds the synthetic-check cookie (`SYNTHETIC_CHECK_COOKIE`) and preview-only secrets.

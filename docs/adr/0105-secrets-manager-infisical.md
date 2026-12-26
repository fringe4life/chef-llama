# Secrets manager: Infisical

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/ops.md#decided](../ops.md#decided)

## Decision

- **Secrets manager: Infisical**, with Varlock as schema and loader (see
  [ADR 0154](./0154-secrets-and-environment-variables.md)).
- US instance `https://app.infisical.com`, project `Chef Llama`,
  `projectId` `7c9492d4-b6bb-42b9-a883-b506dbf82133`.
- Environments `dev`, `staging`, and `prod`. Local Universal Auth; CI deploy
  jobs use Infisical OIDC.
- It holds the synthetic-check cookie (`SYNTHETIC_CHECK_COOKIE`) and
  preview-only secrets.
- Machine Identity creation, preview Infisical slug, rotation owner, bot
  access, and inactive-token cleanup stay open on
  [issue 127](https://github.com/fringe4life/chef-llama/issues/127).

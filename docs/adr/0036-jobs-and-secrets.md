# Jobs and secrets

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#jobs-and-secrets](../ci.md#jobs-and-secrets)

## Decision

| Job | Secrets |
|---|---|
| ESLint + Fallow + `svelte-check --tsgo` | none (`contents: read`) |
| Tests (unit + the single Playwright target, see [tests.md](../tests.md)) | none |
| bundlewatch on the built client | none |
| `bun audit --audit-level=high` + `bun dedupe --check` + OSV-Scanner `--lockfile bun.lock` | none |
| Preview deploy | Infisical OIDC (`id-token: write`) |
| Production deploy | Infisical OIDC; protected environment |
- Do not inject Infisical into lint.

# Lint-enforced security

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#lint-enforced-security](../security.md#lint-enforced-security)

## Decision

- `chef/no-raw-fetch`: global `fetch` is banned; use SvelteKit's `fetch` (exceptions in [lint.md](../lint.md)).
- `flag-hazardous-files.yml`: on `pull_request`, labels PRs that touch `*.hazardous.*` and writes a sticky comment (`contents: read`, `pull-requests: write`, `issues: write`). Fork and Dependabot PRs get a read-only token, so they only get the job summary. No `pull_request_target`. Set `permissions: {}` at the workflow level and grant per job (the example currently grants at the workflow level; align it when adopted).

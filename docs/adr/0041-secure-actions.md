# Secure Actions

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#secure-actions](../ci.md#secure-actions)

## Decision

- `gh actions-lock` → `.github/workflows/actions.lock`, and SHA-pin reusable workflows.
- `permissions: {}` at the workflow level, granted per job.
- `pull_request`, not `pull_request_target` (GitHub blocks it on public repos from 2 Dec 2026).
- Never put `${{ github.event.* }}` in `run:`.
- `cache-mode: read` on untrusted jobs, `none` on deploy.
- zizmor + actionlint. No self-hosted runners while the repo is public.

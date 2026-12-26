# PR close (main cleanup): safety check `STAGE != prod`, then `alchemy destroy --stage pr-{n}`, then delete `pr-{n}/` media (frees a queue slot). Safety net: a fortnightly sweep (cron `0 16 1,15 * *` + `workflow_dispatch`), with failures deduped into one issue labelled `preview-sweep-failure` (needs `issues: write`).

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/previews.md#decided](../previews.md#decided)

## Decision

- PR close (main cleanup): safety check `STAGE != prod`, then `alchemy destroy --stage pr-{n}`, then delete `pr-{n}/` media (frees a queue slot). Safety net: a fortnightly sweep (cron `0 16 1,15 * *` + `workflow_dispatch`), with failures deduped into one issue labelled `preview-sweep-failure` (needs `issues: write`).

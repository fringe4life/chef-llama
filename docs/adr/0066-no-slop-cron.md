# No slop cron

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **No slop cron.** Prod exceptions (Workers Issues → Cursor → draft fix PR) stay a separate **event** path; do **not** poll Workers Logs from GitHub Actions (see [ops.md](../ops.md)). Hunts must not use the cook model or Workers AI (Neurons are account-wide). Premium is required. Hunts do not use a Site-Worker Cron Trigger.

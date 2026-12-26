# Workers are not always-on

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ops.md#decided](../ops.md#decided)

## Decision

- **Workers are not always-on**: rely on cache + a small isolate, not min-instances or cron pings. No cron ping of `/`.

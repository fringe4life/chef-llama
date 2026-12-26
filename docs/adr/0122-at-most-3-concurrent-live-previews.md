# At most 3 concurrent live previews

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/previews.md#decided](../previews.md#decided)

## Decision

- **At most 3 concurrent live previews.** A 4th is queued, not skipped or evicted. A synchronize on a PR that already holds a slot redeploys in place and does not take a second slot.

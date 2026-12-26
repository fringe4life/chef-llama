# Media go to a private R2 bucket on a separate account with a bucket-scoped token. Presigned GET links (TTL **7 days**, the R2 maximum) and the gated preview URL go in **one sticky PR comment**, updated in place on each run (re-run refreshes expired links). R2 lifecycle backstop: **30 days** after object creation.

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/previews.md#decided](../previews.md#decided)

## Decision

- Media go to a private R2 bucket on a separate account with a bucket-scoped token. Presigned GET links (TTL **7 days**, the R2 maximum) and the gated preview URL go in **one sticky PR comment**, updated in place on each run (re-run refreshes expired links). R2 lifecycle backstop: **30 days** after object creation.

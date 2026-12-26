# Edge cases

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#edge-cases](../caching.md#edge-cases)

## Decision

- 301/404/410 are never cached (typo-path heuristic).
- Rate-limit 429s: `Cache-Control: private, no-store`, never `publicCache` (see [security.md](../security.md#rate-limiting)).
- Account deletion purges the `recipe-{ulid}` tags and `recent` as needed. There is no v1 Popular ingredient-set source data to scrub.

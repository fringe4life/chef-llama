# Cache

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#cache](../ci.md#cache)

## Decision

- `actions/cache` on `~/.bun/install/cache`, keyed by `bun.lock`. `bun install --frozen-lockfile` with lifecycle scripts off.
- Leave the 10 GB Actions cache default; a cache over 1 GB is treated as a bug.

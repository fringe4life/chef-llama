# Session IP is hashed

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#session-ip-is-hashed](../security.md#session-ip-is-hashed)

## Decision

- `session.ipAddress` stores `HMAC-SHA256(key, ip)`, never the raw IP. Keep `advanced.ipAddress.ipAddressHeaders: ["cf-connecting-ip"]` so Better Auth reads the client IP, and replace it with the HMAC in a `databaseHooks.session.create.before` hook before the row is written.

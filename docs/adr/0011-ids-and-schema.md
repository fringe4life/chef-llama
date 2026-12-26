# IDs and schema

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/auth.md#ids-and-schema](../auth.md#ids-and-schema)

## Decision

- `user.id` is the only identity: a lowercase ULID via `generateId` (see [data.md](../data.md#ids-accepted-15-nov-2026)). `AUTH_DB` holds only `user`/`session`/`account`/`verification`. The Better Auth CLI generates the Drizzle schema.
- `session.ipAddress` is stored as an HMAC, never the raw IP (see [security.md](../security.md#session-ip-is-hashed)).

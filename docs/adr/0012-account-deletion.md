# Account deletion

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/auth.md#account-deletion](../auth.md#account-deletion)

## Decision

- Deletes the Cook's recipes (does not anonymise them). `beforeDelete` queues a cleanup job. Old URLs return 410.

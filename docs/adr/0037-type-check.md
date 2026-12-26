# Type-check

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#type-check](../ci.md#type-check)

## Decision

- `svelte-kit sync && svelte-check --tsgo --tsconfig ./tsconfig.json --output machine`. Use **TS ~6** for the Kit compile and `--tsgo`, not `--tsgo-experimental-api`. Skip `svelte-check-native`.

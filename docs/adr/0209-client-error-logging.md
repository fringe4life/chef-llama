# Client error logging

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/v2.md#decided-as-v2-with-the-v1-guard](../v2.md#decided-as-v2-with-the-v1-guard)

## Decision

Client error logging: `src/hooks.client.ts` `handleError` sends a small beacon (route id, error name/message, build version, no PII) to a **rate-limited** server endpoint that logs through `log.hazardous.ts`

**v1 guard:** **No client logging in v1.** `hooks.client.ts` can't call `console` (lint) or import `#lib/server`.

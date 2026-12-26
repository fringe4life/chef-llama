# Export paths

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Export paths** (verified against Cursor docs, 16 Nov 2026): prefer `CURSOR_TRANSCRIPT_PATH` in a `stop` hook when transcripts are enabled ([Hooks](https://cursor.com/docs/hooks)); else v0 `GET /v0/agents/{id}/conversation` if a Cursor API key is in the environment (do not commit a key; [v0 API](https://cursor.com/docs/cloud-agent/api/v0)); always-available fallback is an end-of-run structured export. v1 has no REST transcript route; the SSE stream expires.

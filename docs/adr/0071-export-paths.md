# Export paths

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/factory.md#decided](../factory.md#decided)
- Issue pointers: #128

## Decision

- Destination is Langfuse (optional R2 for raw archives), after redaction.
  Prefer `CURSOR_TRANSCRIPT_PATH` in a `stop` hook when transcripts are
  enabled ([Hooks](https://cursor.com/docs/hooks)); else v0
  `GET /v0/agents/{id}/conversation` if a Cursor API key is in the
  environment (do not commit a key;
  [v0 API](https://cursor.com/docs/cloud-agent/api/v0)); fallback is an
  end-of-run structured export. v1 has no REST transcript route; the SSE
  stream expires. Verify Cloud Agent hook transcripts when wiring
  `tq-my44o4zq-0l310`. Do not write exports under `.agents/retros/` in Git.

# Transcript store

- Status: Accepted
- Date: 2026-11-18, 2026-12-26
- Topic: [docs/factory.md#decided](../factory.md#decided)
- Issue pointers: #128

## Decision

- Trace and transcript friction analysis lives in **Langfuse**
  (`tq-my44o4zq-0l310`), not in Git. Do **not** commit `.agents/retros/` (or
  matching `.meta.yml` files) to any branch. That removes the pre-merge
  cleanup step.
- Redact **before** uploading traces or transcripts to Langfuse. Optional R2
  archives of raw material are allowed only after the same redaction
  ([ADR 0069](./0069-redact-first.md)).
- Cloud Agent hook transcripts (`CURSOR_TRANSCRIPT_PATH`) are verified when
  Langfuse is wired, not stored in the repo.
- GitHub PR bodies stay short. They are not a transcript store.

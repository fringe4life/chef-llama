# Redact first

- Status: Accepted
- Date: 2026-11-18, 2026-12-26
- Topic: [docs/factory.md#decided](../factory.md#decided)
- Issue pointers: #128

## Decision

- **Redact first** (gitleaks and/or trufflehog patterns, plus generic email,
  token and key patterns; personal identifiers load at runtime from the
  `REDACT_DENYLIST` secret, never written in the repo) — the repo is public.
  Replace hits with `REDACTED-<kind>`. If redaction fails, do not upload.
- Redaction runs **before** traces or transcripts go to Langfuse or optional
  R2. Nothing under `.agents/retros/` is committed, so there is no `.meta.yml`
  redaction flag in Git.

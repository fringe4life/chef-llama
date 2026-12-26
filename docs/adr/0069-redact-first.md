# Redact first

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Redact first** (gitleaks and/or trufflehog patterns, plus generic email, token and key patterns; personal identifiers load at runtime from the `REDACT_DENYLIST` secret, never written in the repo) — the repo is public. Replace hits with `REDACTED-<kind>` and record `redacted: true` in `.meta.yml`. If redaction fails, do not store the file.

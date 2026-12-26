# Transcript store

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Transcript store:** redacted files under **`.agents/retros/` on the PR branch**. Layout: `.agents/retros/<date>-<pr-or-sha>-<agent_id>.jsonl` plus a matching `.meta.yml` (pointers, hashes, redaction status). Short pointer in the PR body only (GitHub’s practical body cap is about **65,536** characters — too small for a transcript). Do **not** merge `.agents/retros/` to `main` (keeps docs few; the reviewer reads the PR head ref). Optional Actions artifact backup (`retention-days: 30`; platform default is 90 days). Not a gist or a long-lived extra branch.

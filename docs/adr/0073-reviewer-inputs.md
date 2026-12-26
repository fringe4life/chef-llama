# Reviewer inputs

- Status: Accepted
- Date: 2026-11-18, 2026-12-26
- Topic: [docs/factory.md#decided](../factory.md#decided)
- Issue pointers: #128

## Decision

- Weekly `correct` uses repeat code-mistake signals (CI, lint, tests, skills).
- Langfuse holds redacted traces and transcripts for friction analysis.
- A human-invoked `/retro` may also read CI failures/reruns, PR review
  threads, `eslint-disable` / `@ts-expect-error` / `*.hazardous.*` diffs,
  reverts, and open issues for dedupe.
- Do not read `.agents/retros/` from Git; those files are not committed.
- Cap **five** proposals; stay silent if nothing clears the threshold.
  Output is a lint, test, skill, or architecture change — never a code
  comment and never a new sprawling doc.

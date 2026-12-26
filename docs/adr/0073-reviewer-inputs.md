# Reviewer inputs

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Reviewer inputs:** `.agents/retros/` on PR heads in the window; optional artifact backup; CI failures/reruns; PR review threads; `eslint-disable` / `@ts-expect-error` / `*.hazardous.*` diffs; reverts; open issues for dedupe. Cap **five** proposals; stay silent if nothing clears the threshold. Output is one draft issue or one draft PR. Each proposal is a lint, test, skill, or architecture change — never a code comment and never a new sprawling doc.

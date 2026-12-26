# Workflows beyond the gate

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/ci.md#workflows-beyond-the-gate](../ci.md#workflows-beyond-the-gate)
- Issue pointers: #128

## Decision

- `flag-hazardous-files.yml`: labels PRs touching `*.hazardous.*` and writes a sticky comment (see [lint.md](../lint.md)).
- Preview pipeline: early CI → classify scope → `alchemy deploy --stage pr-{n}` → Playwright → R2 media; PR close → destroy; fortnightly sweep (see [previews.md](../previews.md)).
- Synthetic check: in CI in v1; in v1.1 on a GitHub Actions `schedule` plus after each deploy (see [tests.md](../tests.md#synthetic-check)).
- Do not add `collect-friction.yml` for a scheduled retro. Friction traces go
  to Langfuse after redaction ([factory.md](../factory.md)). There is no
  architecture-hunt Cursor Automation.

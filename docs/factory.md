# Software factory: architecture hunt and agent-friction review

> Settled decisions live in ADRs; this file links to them. Open items: GitHub issues labelled `doc:factory`. Lint: [lint.md](./lint.md). Observability: [ops.md](./ops.md). Actions: [ci.md](./ci.md).

This is the recurring **outlet** for agent work. Comments and raw `$effect` are banned; agents instead attach a redacted transcript (or export/summary) at the end of each run, and a cron **reviewer** — not the implementer — turns repeated friction into lint rules, tests, skills, or architecture changes. Doc files stay few.

## Decided

- There is no GitHub Actions “architecture cron” on `main` today: [ADR 0064](./adr/0064-there-is-no-github-actions-architecture-cron-on-main-today.md) (`2026-11-16`)
- Three scheduled Automations: [ADR 0065](./adr/0065-three-scheduled-automations.md) (`2026-11-16`)
- No slop cron: [ADR 0066](./adr/0066-no-slop-cron.md) (`2026-11-16`)
- Do not rely on self-review alone: [ADR 0067](./adr/0067-do-not-rely-on-self-review-alone.md) (`2026-11-18`)
- Transcript store: [ADR 0068](./adr/0068-transcript-store.md) (`2026-11-18`)
- Redact first: [ADR 0069](./adr/0069-redact-first.md) (`2026-11-18`)
- Export size: [ADR 0070](./adr/0070-export-size.md) (`2026-11-18`)
- Export paths: [ADR 0071](./adr/0071-export-paths.md) (`2026-11-16`)
- Reviewer model availability: [ADR 0072](./adr/0072-reviewer-model-availability.md) (`2026-11-16`)
- Reviewer inputs: [ADR 0073](./adr/0073-reviewer-inputs.md) (`2026-11-18`)
- No comment or doc sprawl: [ADR 0074](./adr/0074-no-comment-or-doc-sprawl.md) (`2026-11-18`)
- Pocock `/retro` skill: [ADR 0075](./adr/0075-pocock-retro-is-a-real-user-invoked-skill-disable-model-invo.md) (`2026-11-16`)
- Monthly retro cost (estimate, ~10 runs): [ADR 0076](./adr/0076-monthly-retro-cost-estimate-10-runs.md) (`2026-11-18`)

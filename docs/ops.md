# Ops: observability, logging, warm Workers, Automations, deps ledger

> Settled decisions live in ADRs; this file links to them. Open items: GitHub issues labelled `doc:ops`. Index: [DECISIONS.md](./DECISIONS.md).

## Decided

- Observability v1: [ADR 0099](./adr/0099-observability-v1.md) (`2026-11-16`)
- Workers are not always-on: [ADR 0100](./adr/0100-workers-are-not-always-on.md) (`2026-11-16`)
- v1 public list is Recent: [ADR 0101](./adr/0101-v1-public-list-is-recent.md) (`2026-11-25`)
- Request billing with Workers Cache on: [ADR 0102](./adr/0102-request-billing-with-workers-cache-on.md) (`2026-11-17`)
- Production exceptions: [ADR 0103](./adr/0103-production-exceptions.md) (`2026-11-16`)
- Three scheduled Cursor Automations: [ADR 0104](./adr/0104-three-scheduled-cursor-automations.md) (`2026-11-16`, `2026-12-26`)
- Secrets manager: Infisical: [ADR 0105](./adr/0105-secrets-manager-infisical.md) (`2026-11-16`, `2026-12-26`)
- Domain: `chefllama.nz`: [ADR 0106](./adr/0106-domain-chefllamanz.md) (`2026-11-16`)
- Synthetic check schedule (v1.1): GitHub Actions: [ADR 0107](./adr/0107-synthetic-check-schedule-v11-github-actions.md) (`2026-11-16`)

### Logging

- Settled in [ADR 0108](./adr/0108-logging.md) (`2026-11-16`).

### Agent skills

- Settled in [ADR 0109](./adr/0109-agent-skills.md) (`2026-11-16`).

## Open

- Name the rotation owner for Infisical-managed secrets and preview tokens.
- Decide how bots obtain Infisical-managed values.
- Define inactive-token cleanup.
- Create the Infisical Machine Identity if it is not already in the Infisical UI.

Track these on [issue 127](https://github.com/fringe4life/chef-llama/issues/127).

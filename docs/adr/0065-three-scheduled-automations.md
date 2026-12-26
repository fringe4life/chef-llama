# Three scheduled Automations

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Three scheduled Automations** (Coinnich, 16 Nov 2026; cap raised from 2). They are:
  1. **Architecture hunt** — skill = Pocock `improve-codebase-architecture`, **issues only**, **PR creation off**. Model still **Composer 2.5 standard** (Fast off) unless that is later changed. Cadence (fortnightly vs weekly): `doc:factory` / `doc:ops`.
  2. **Agent-friction retro** — the third, **separate** Automation, **every 3 days**, reviewer model **Grok 4.6 medium**, **Fast off**. (~10 runs a month.) Daily would be ideal but costs too much. Agents are the main code writers and need this built-in outlet. Folding retro into the architecture hunt is rejected (different model, prompt and cadence).
  3. **Deps review** — monthly; it also keeps the exact `package.json` versions current (see [ci.md](../ci.md#dependencies)).

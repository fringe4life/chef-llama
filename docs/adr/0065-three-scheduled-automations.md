# Three scheduled Automations

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/factory.md#decided](../factory.md#decided)
- Issue pointers: #128

## Decision

- The scheduled **architecture hunt** Automation is dropped. Architecture is
  enforced by Fallow v4, `bulletproof` zones, ADRs, feature blueprints, and
  `correct` (see [folder-organisation.md](../folder-organisation.md) and
  [lint.md](../lint.md)).
- **`pstack`'s `correct`** runs **weekly**. It replaces the automated
  agent-friction retro for repeat code mistakes.
- **`retro` stays manual** (human-invoked). It is not a scheduled Automation.
- The **monthly deps review** Automation remains (see [ci.md](../ci.md#dependencies)).
- Trace and transcript friction analysis moves to **Langfuse**
  (`tq-my44o4zq-0l310`). See [ADR 0068](./0068-transcript-store.md).

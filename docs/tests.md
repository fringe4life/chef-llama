# Tests: seams, fixtures, Playwright, synthetic check

> Settled decisions live here, and this file **owns the Playwright setup**. Open items: GitHub issues labelled `doc:tests`.

## Decided

### Test runner

- Settled in [ADR 0166](./adr/0166-test-runner.md) (`2026-11-18`).

### Playwright

- Settled in [ADR 0167](./adr/0167-playwright.md) (`2026-11-16`).

### Synthetic check

- Settled in [ADR 0168](./adr/0168-synthetic-check.md) (`2026-11-16`).

### Seams

- Settled in [ADR 0169](./adr/0169-seams.md) (`2026-11-16`).

### Lint tests

- Settled in [ADR 0170](./adr/0170-lint-tests.md) (`2026-11-16`).

### Previews

- Settled in [ADR 0171](./adr/0171-previews.md) (`2026-11-16`).
## Candidate: TanStack Oracles

Not a decision. Status: under evaluation, not adopted.

- Links: [TanStack Oracles docs](https://tanstack.com/oracles/latest) and
  [TanStack/oracles on GitHub](https://github.com/TanStack/oracles).
- What it is: alpha (v0.0.1, Dec 2026). Property-based, model-based and mutation
  testing of executable "laws" via `oracleProperty`.
- Requirements: Vitest 4.1 or later, fast-check 4 and Node 20 or later. The Vitest
  requirement is met: `package.json` pins `"vitest": "5.1.2"`.
- Mutation runs belong in CI only, never on the maintainer's low-spec local PC.
- First pilot, when the time comes: the rule that a recipe needs at least 3 pantry
  chips, not counting staples. Later candidates: credit/payment maths and the
  commit-identity rules.

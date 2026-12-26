# Branch previews

> Settled decisions live in ADRs; this file links to them. Open items: GitHub issues labelled `doc:previews`. Index: [DECISIONS.md](./DECISIONS.md).

## Decided

- Mechanism: [ADR 0117](./adr/0117-mechanism-alchemy-per-pr-stages-pr-n-each-with-an-isolated-c.md) (`2026-11-16`)
- Not Version URLs: [ADR 0118](./adr/0118-not-version-urls.md) (`2026-11-16`)
- Gate: [ADR 0119](./adr/0119-gate-early-ci-typecheck-incl-svelte-check-tsgo-lint-tests-bu.md) (`2026-11-16`)
- Hostname: [ADR 0120](./adr/0120-hostname-a-workers-custom-domain-pr-npreviewchefllamanz-with.md) (`2026-11-16`)
- Access service tokens: [ADR 0121](./adr/0121-agents-use-one-access-service-token-per-consumer-class-ci-cr.md) (`2026-11-16`)
- At most 3 concurrent live previews: [ADR 0122](./adr/0122-at-most-3-concurrent-live-previews.md) (`2026-11-18`)
- PR close: [ADR 0123](./adr/0123-pr-close-main-cleanup-safety-check-stage-prod-then-alchemy-d.md) (`2026-11-18`)
- Media: [ADR 0124](./adr/0124-media-go-to-a-private-r2-bucket-on-a-separate-account-with-a.md) (`2026-11-18`)

### Not adding

- Settled in [ADR 0125](./adr/0125-not-adding.md) (`2026-11-16`).

### Preview login

- Settled in [ADR 0126](./adr/0126-preview-login.md) (`2026-12-08`).

### Workers AI on previews

- Settled in [ADR 0127](./adr/0127-workers-ai-on-previews.md) (`2026-12-08`).

### `APP_ENV`

- Settled in [ADR 0128](./adr/0128-app-env.md) (`2026-12-08`, `2026-12-26`).

## Open

- Infisical environment for previews: per-PR env vs one shared `preview`.
- How preview bots obtain Infisical-managed values, and inactive-token cleanup.

Track these on [issue 127](https://github.com/fringe4life/chef-llama/issues/127).

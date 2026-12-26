# Alchemy prod and destroy

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/cursor-hooks.md#alchemy-prod-and-destroy](../cursor-hooks.md#alchemy-prod-and-destroy)

## Decision

`alchemy destroy` ([docs](https://alchemy.run/cli/destroy/)) deletes **every resource in one stack + stage** (Workers, R2 buckets, D1 databases, Durable Objects, unless a resource was declared with `RemovalPolicy.retain()`). `--yes` skips the approval prompt. Stages are isolated ([docs](https://alchemy.run/environments/stages/)): each has its own state file and physical names, so `alchemy destroy --stage pr-147` does not touch `prod`. A bare `alchemy destroy` defaults to `live_$USER`, not prod.

The danger is an agent with local Cloudflare / Infisical credentials running `alchemy deploy --stage prod` (ships unreviewed code, using whatever secrets the laptop has) or `alchemy destroy --stage prod --yes` (irreversibly deletes production D1 / R2 / Durable Object state). `alchemy dev --stage prod` is also a live ⇄ local replacement of that stage. `alchemy nuke` enumerates and deletes everything a provider can see in the account, across stages.

So the shell guard denies prod/production deploy, destroy and dev, and denies `nuke`. It does **not** deny preview or personal-sandbox destroy (`pr-*`, `live_$USER`, `dev_$USER`), which CI and developers need.

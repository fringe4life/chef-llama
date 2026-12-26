# Runners

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#runners](../ci.md#runners)

## Decision

- **Sengi** runs the PR brake jobs (lint, typecheck, Fallow, tests, zizmor/actionlint). Sengi works with personal repos and intercepts `actions/cache`. Not Blacksmith (organisations only).
- Visual and eval checks do not run on every PR.
- **No Turborepo** in v1: one Alchemy + Vite project and one `check` script (see [folder-organisation.md](../folder-organisation.md)).

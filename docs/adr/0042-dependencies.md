# Dependencies

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ci.md#dependencies](../ci.md#dependencies)

## Decision

- **Exact versions only** in `package.json`: no `^`, `~` or `*`. Set `[install] exact = true` in `bunfig.toml` so `bun add` writes exact versions. This includes Alchemy (latest v2 when coding starts) and Fallow (currently 3.43.1).
- Versions are kept current by the **monthly deps review** Automation (see [factory.md](../factory.md)) and **Dependabot** (`bun` + `github-actions`, weekly, keep `cooldown`), not Renovate. Dependabot raises the pinned version; it never introduces a range. Pair with `bun audit` / OSV.
- **Dependabot is not configured yet:** the repo has no `.github/` folder on any branch (checked 16 Nov 2026 NZDT), so there is no `dependabot.yml` and no workflow. Add `.github/dependabot.yml` when coding starts, with `package-ecosystem: "bun"` (Dependabot supports the text `bun.lock`, Bun ≥ 1.1.39) and `package-ecosystem: "github-actions"`, `schedule.interval: weekly`, and a `cooldown` (Dependabot's default is 3 days for version updates; security updates skip it).

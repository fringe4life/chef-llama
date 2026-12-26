# Dependencies

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/ci.md#dependencies](../ci.md#dependencies)

## Decision

- **Exact versions only** in `package.json`: no `^`, `~` or `*`. Set `[install] exact = true` in `bunfig.toml` so `bun add` writes exact versions. This includes Alchemy (latest v2 when coding starts) and Fallow (`fallow` plus matching `fallow-type-aware`). `bunfig.toml` lists both on `minimumReleaseAgeExcludes`.
- Versions are kept current by the **monthly deps review** Automation (see [factory.md](../factory.md)) and **Dependabot** (`bun` + `github-actions`, weekly, keep `cooldown`), not Renovate. Dependabot raises the pinned version; it never introduces a range. Pair with `bun audit` / OSV.
- **Dependabot is not configured yet:** there is no `.github/dependabot.yml`. Add it with `package-ecosystem: "bun"` (Dependabot supports the text `bun.lock`, Bun ≥ 1.1.39) and `package-ecosystem: "github-actions"`, `schedule.interval: weekly`, and a `cooldown` (Dependabot's default is 3 days for version updates; security updates skip it).

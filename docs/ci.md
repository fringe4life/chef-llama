# CI, hooks, dependencies, GitHub Actions

> Topic file (docs-restructure spike, 16 Nov 2026 NZDT). This file is the only place these decisions live. **Decided** is settled; **Open** is not. Previews are in [previews.md](./previews.md), security in [security.md](./security.md), lint rules in [lint.md](./lint.md), the software-factory and agent-friction jobs in [factory.md](./factory.md).

## Decided

### Required checks (today)

Authoritative merge blockers on `main`. [`CONTRIBUTING.md`](../CONTRIBUTING.md)
links here; do not list a different set there.

- `checks/identity` — author, committer, and the one Co-authored-by trailer
- `checks/docs` — 30/40/120 line caps, `docs/*.md` path existence, `## Decided` index
- `SonarCloud Code Analysis`
- `SonarCloud`

Statuses come from `@fringe4life/chef-llama` (`./checks`; `./coordinator` wakes
on them). `checks/docs` does not run the extra local `bun run check:agents`
rules: markdown links/anchors in `AGENTS.md`, `CONTRIBUTING.md`, and
`docs/DECISIONS.md`.

Qodo is advisory ([`REVIEW.md`](../REVIEW.md)); it is not a required check.
**The merge is the coordinator's, and GitHub itself enforces nothing.** `main`
has no branch protection (checked 26 Dec 2026), and `allow_auto_merge` is true
only as belt-and-braces: `./coordinator` is what actually merges, about 40 s
after the required checks go green, so `gh pr merge --auto` looks inert. Never
merge a SHA that has not passed the required checks, and if HEAD moved since the
last green run, wait for a new one. Escalate with `needs-ruling` or
`needs-clarity` when a human call is needed.

**A squash body duplicates the trailer, and the guard cannot see it.** The repo
setting is `squash_merge_commit_message: COMMIT_MESSAGES`, which concatenates
every commit message — each already carrying its own `Co-authored-by` — so a
two-commit PR lands on `main` with three trailers (PR #118, 26 Dec 2026).
`checks/identity` reads the PR head and never the concatenated body, so the
violation lands unchecked, and it cannot be repaired afterwards: this repo
forbids force-push and rebase. Prefer `PR_BODY`, so the PR body's single trailer
becomes the commit body; otherwise keep a PR to one commit, or merge by hand
with an explicit `--subject` / `--body`.

Planned Actions jobs below (ESLint, tests, deploy, …) are the intended CI gate
once they exist; they are not merge blockers yet.

### Jobs and secrets

| Job | Secrets |
|---|---|
| ESLint + Fallow + `svelte-check --tsgo` | none (`contents: read`) |
| Tests (unit + the single Playwright target, see [tests.md](./tests.md)) | none |
| bundlewatch on the built client | none |
| `bun audit --audit-level=high` + `bun dedupe --check` + OSV-Scanner `--lockfile bun.lock` | none |
| Preview deploy | Infisical OIDC (`id-token: write`) |
| Production deploy | Infisical OIDC; protected environment |
- Do not inject Infisical into lint.

### Type-check
- `svelte-kit sync && svelte-check --tsgo --tsconfig ./tsconfig.json --output machine`. Use **TS ~6** for the Kit compile and `--tsgo`, not `--tsgo-experimental-api`. Skip `svelte-check-native`.

### bundlewatch
- Public pages **0 JS**; `/pantry` about **43 KB** brotli; CSS budget set by measurement (don't invent a number).

### Runners
- **Sengi** runs the PR brake jobs (lint, typecheck, Fallow, tests, zizmor/actionlint). Sengi works with personal repos and intercepts `actions/cache`. Not Blacksmith (organisations only).
- Visual and eval checks do not run on every PR.
- **No Turborepo** in v1: one Alchemy + Vite project and one `check` script (see [folder-organisation.md](./folder-organisation.md)).

### Cache
- `actions/cache` on `~/.bun/install/cache`, keyed by `bun.lock`. `bun install --frozen-lockfile` with lifecycle scripts off.
- Leave the 10 GB Actions cache default; a cache over 1 GB is treated as a bug.

### Secure Actions
- `gh actions-lock` → `.github/workflows/actions.lock`, and SHA-pin reusable workflows.
- `permissions: {}` at the workflow level, granted per job.
- `pull_request`, not `pull_request_target` (GitHub blocks it on public repos from 2 Dec 2026).
- Never put `${{ github.event.* }}` in `run:`.
- `cache-mode: read` on untrusted jobs, `none` on deploy.
- zizmor + actionlint. No self-hosted runners while the repo is public.

### Dependencies
- **Exact versions only** in `package.json`: no `^`, `~` or `*`. Set `[install] exact = true` in `bunfig.toml` so `bun add` writes exact versions. This includes Alchemy (latest v2 when coding starts) and Fallow (currently 3.43.1).
- Versions are kept current by the **monthly deps review** Automation (see [factory.md](./factory.md)) and **Dependabot** (`bun` + `github-actions`, weekly, keep `cooldown`), not Renovate. Dependabot raises the pinned version; it never introduces a range. Pair with `bun audit` / OSV.
- **Dependabot is not configured yet:** the repo has no `.github/` folder on any branch (checked 16 Nov 2026 NZDT), so there is no `dependabot.yml` and no workflow. Add `.github/dependabot.yml` when coding starts, with `package-ecosystem: "bun"` (Dependabot supports the text `bun.lock`, Bun ≥ 1.1.39) and `package-ecosystem: "github-actions"`, `schedule.interval: weekly`, and a `cooldown` (Dependabot's default is 3 days for version updates; security updates skip it).

### Hooks
- Git hooks: husky + lint-staged. While the codebase is small, `pre-commit` runs lint-staged `eslint --fix --cache` on staged files, then `bun dedupe --check`, `bun run test` (Vitest; never bare `bun test`) and `svelte-check --tsgo` (`svelte-check` stays on pre-commit). `pre-push` runs the **same** `bun audit --audit-level=high` as CI (full audit, no `--prod`; justification in [lint.md](./lint.md#pre-commit-husky--lint-staged)). Thresholds can move unit tests later, not `svelte-check`. Hooks can be skipped, so they do not replace the jobs above.
- Cursor agent hooks (`.cursor/hooks.json`): [cursor-hooks.md](./cursor-hooks.md).
- Neither replaces CI. Today's merge blockers are the [required checks](#required-checks-today); the jobs in this file are the planned Actions gate (full ESLint, Fallow, `svelte-check --tsgo`, unit tests, Playwright on the preview, `bun audit --audit-level=high`, and `bun dedupe --check`).

### Workflows beyond the gate
- `flag-hazardous-files.yml`: labels PRs touching `*.hazardous.*` and writes a sticky comment (see [lint.md](./lint.md)).
- Preview pipeline: early CI → classify scope → `alchemy deploy --stage pr-{n}` → Playwright → R2 media; PR close → destroy; fortnightly sweep (see [previews.md](./previews.md)).
- Synthetic check: in CI in v1; in v1.1 on a GitHub Actions `schedule` plus after each deploy (see [tests.md](./tests.md#synthetic-check)).
- Optional `collect-friction.yml` (no model): an evidence pack for the agent-friction retro. The architecture hunt itself is a Cursor Automation, not a GitHub Actions cron (see [factory.md](./factory.md)).

### Repo
- Public until coding starts, then private. Private stops anonymous clones of the source; it does not hide deployed JS or a copied prompt, and it is not a secrets strategy (secrets are in Infisical either way).
- When flipping to private: Actions minutes become billed after the included amount; existing public forks stay public and detach; Dependabot version jobs still run without using minutes; stars and watchers are wiped.
- GitHub is for tasks only: decisions live in these topic files, and a task links to the section it implements.

## Open
- Sengi timing: from the first PR, or from when the repo goes private (GitHub-hosted runners are free while it is public). When private, the included Actions minutes are US$12 (Free) / US$18 (Pro) per billing account, shared across all private repos.
- A CI check that fails on any range specifier in `package.json` (a few lines in `scripts/`), so the exact-version rule cannot drift.

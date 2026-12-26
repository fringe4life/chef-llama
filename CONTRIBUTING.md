# Contributing

Setup, commands and gates. The [README](./README.md) is the front door and
[AGENTS.md](./AGENTS.md) routes every other topic; this file keeps only what a
config or a `docs/` topic file does not already say.

Paid-for and emailed work still need Coinnich's yes. Merge is gated auto-merge
(see [PR workflow](#pr-workflow)).

## Setup and commands

Use bun. Pin exact dependency versions in `package.json` (no `^`, `~`, or `*`).

`bun install` runs `prepare` (`husky`). Scripts live in [`package.json`](./package.json):

- `bun run check:agents` — 30/40/120 line caps, `docs/*.md` paths, `## Decided`
  index, plus local markdown links/anchors in `AGENTS.md`, this file, and
  [`docs/DECISIONS.md`](./docs/DECISIONS.md) (`scripts/check-agents-md.mjs`)
- `bun run build` / `bun run lint` / `bun run check` — Vite build, ESLint, svelte-check
- `bun run test` — Vitest (`vitest run --exclude 'spikes/**'`). Never bare `bun test`.
- `bun run fallow` — Fallow `audit` (new-only PR gate).
- `bun run ingredients:generate` / `bun run ingredients:validate` — NZ pantry seed

Do not skip Git hooks (`--no-verify`, `HUSKY=0`); fix the lint error.

### Pre-commit (Husky)

[`.husky/pre-commit`](./.husky/pre-commit) runs `lint-staged`, then
`bun scripts/check-agents-md.mjs --staged`, then `bun run test`.
`lint-staged` also runs the staged agents check when `AGENTS.md`, this file, or
`docs/**/*.md` is staged. Detail and the intended full hook set:
[docs/lint.md](./docs/lint.md#pre-commit-husky--lint-staged).
[`.husky/prepare-commit-msg`](./.husky/prepare-commit-msg) and
[`.husky/commit-msg`](./.husky/commit-msg) enforce commit identity
([docs/ci.md](./docs/ci.md#commit-identity)).

### CI gates

Required checks on a PR are listed in [docs/ci.md](./docs/ci.md#required-checks-today)
(`@fringe4life/chef-llama` `./checks` / `./coordinator`, plus SonarCloud; do not
edit that Kody package from this repo):

- `checks/identity` — author, committer, and the one Co-authored-by trailer
- `checks/docs` — 30/40/120 line caps, `docs/*.md` path existence, `## Decided` index
- `SonarCloud Code Analysis` and `SonarCloud`

`checks/docs` is a subset of local `bun run check:agents`, which also checks
markdown links/anchors in `AGENTS.md`, this file, and `docs/DECISIONS.md`.

Qodo is advisory ([`REVIEW.md`](./REVIEW.md); optional [`.pr_agent.toml`](./.pr_agent.toml)).

## Commit identity and trailers

Author **and** committer must be `fringe4life <9681404+fringe4life@users.noreply.github.com>`.
Bot commits use that same name and address.

Exactly one trailer, including squash and merge commits:

`Co-authored-by: Coinnich <chefllamanz@gmail.com>`

Never put a personal Proton address in a commit, the repo, or committed config.
Husky hooks and `checks/identity` enforce this
([docs/ci.md](./docs/ci.md#commit-identity)).
No force-push or rebase.

Before committing, `chmod a-x` any `commit-msg.cursor.co-author` and
`prepare-commit-msg.cursor.co-author` hooks (check `.git/hooks` and
`git config core.hooksPath`), then set:

```text
git config user.name "fringe4life"
git config user.email "9681404+fringe4life@users.noreply.github.com"
```

## PR workflow

- Use `@fringe4life/github` for git and PR ops where it is available.
- `@fringe4life/team-queue` **WIP-1 rule**: only one Ready-for-review PR at a time.
  If another Ready PR is already open, open as Draft or enqueue in
  `@fringe4life/team-queue`.
- **Kombai pre-flight:** never `git merge main` into an already-merged branch;
  always branch fresh from `main`.
- Merge is gated auto-merge once required checks pass (see
  [docs/ci.md](./docs/ci.md#required-checks-today)). Escalate with
  `needs-ruling` or `needs-clarity` when a human call is needed (same triage
  labels as 3dmodels). Paid-for and emailed work still need Coinnich's yes.
- Merge only a SHA that has passing required checks. If HEAD moved after the
  last green run, wait for a new one (GitHub auto-merge does this).

Settled decisions live in [`docs/adr/`](./docs/adr/README.md), indexed in
[`docs/DECISIONS.md`](./docs/DECISIONS.md). Topic files link to those ADRs
instead of restating them. GitHub issues are short tasks that link to a topic
or ADR; they never carry decisions. Grill-round issue comments are context
only. Change a decision only by editing its ADR in a PR Coinnich approves.
If a task needs a decision, track it in a GitHub issue labelled `doc:<topic>`.
See [docs/skills.md](./docs/skills.md).

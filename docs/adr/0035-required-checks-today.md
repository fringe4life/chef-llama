# Required checks (today)

- Status: Accepted
- Date: 2026-12-13, 2026-12-26
- Topic: [docs/ci.md#required-checks-today](../ci.md#required-checks-today)
- Issue pointers: #118

## Decision

Authoritative merge blockers on `main`. [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
links here; do not list a different set there.

- `checks/identity` — author, committer, and the one Co-authored-by trailer
- `checks/docs` — 30/40/120 line caps, `docs/*.md` path existence, `## Decided` index
- `SonarCloud Code Analysis`
- `SonarCloud`

Statuses come from `@fringe4life/chef-llama` (`./checks`; `./coordinator` wakes
on them). `checks/docs` does not run the extra local `bun run check:agents`
rules: markdown links/anchors in `AGENTS.md`, `CONTRIBUTING.md`, and
`docs/DECISIONS.md`.

Qodo is advisory ([`REVIEW.md`](../../REVIEW.md)); it is not a required check.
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

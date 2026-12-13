# Kody-stored skills for Chef Llama

Some agent skills for this repo live in private Kody packages, not in this repo.
All `@fringe4life` packages stay private. Never publish them to the Kody community.
Kody `SKILL.md` is the source of truth; do not duplicate skill body here.

Repo-specific skills `feature`, `coordination`, `brands`, and `design-briefs` live in
`@fringe4life/chef-llama`. `design-briefs` calls `@fringe4life/design-briefs` scoped by
`repo: "chef-llama"`.

## Load

Kody `search({ entity })` with the exact entity:

- `feature`: `package:@fringe4life/chef-llama#skills/feature/SKILL.md`
- `coordination`: `package:@fringe4life/chef-llama#skills/coordination/SKILL.md`
- `brands`: `package:@fringe4life/chef-llama#skills/brands/SKILL.md`
- `design-briefs`: `package:@fringe4life/chef-llama#skills/design-briefs/SKILL.md`
- `see-pr-through`: `package:see-pr-through#skills/see-pr-through/SKILL.md`

## Kombai

Setup, identity, and git/PR ops: [`CONTRIBUTING.md`](../../CONTRIBUTING.md).
Use `@fringe4life/github` where it is available.

**Pre-flight:** always branch fresh from `main`. Never `git merge main` into an
already-merged branch. Merge only a SHA that passed required checks; if HEAD
moved, wait for a new green run.

# Agent rules — Chef Llama

Nothing merges, is paid for, or is emailed without Coinnich's explicit yes.
No force-push or rebase.
Author and committer: `9681404+fringe4life@users.noreply.github.com`.
The only trailer is `Co-authored-by: Coinnich <chefllamanz@gmail.com>`
(merge commits too). Never put his personal (Proton) address in a commit,
the repo, or committed config.

Use bun; pin exact dependency versions (no `^`, `~`, or `*`).
Do not skip Git hooks (`--no-verify`, `HUSKY=0`); fix the lint error.

Decisions live only in `docs/` topic files (each has Decided and Open).
There are no ADRs. GitHub issues are short tasks that link to a topic;
they never carry decisions. Grill-round issue comments are context only.
Change a decision only by editing that Decided section in a PR Coinnich approves.
If a task needs a decision, add it to the topic's Open section.
Write decisions inline in the topic file; ADR-writing skills do that too (see `docs/skills.md`).
Settled-decision index: `docs/DECISIONS.md`.

Topic files:
`docs/ads.md` `docs/ai.md` `docs/auth.md` `docs/caching.md` `docs/chart.md`
`docs/ci.md` `docs/cursor-hooks.md` `docs/data.md` `docs/factory.md`
`docs/folder-organisation.md` `docs/GLOSSARY.md` `docs/icons.md` `docs/lint.md`
`docs/ops.md` `docs/payments.md` `docs/previews.md` `docs/product.md`
`docs/security.md` `docs/seo.md` `docs/skills.md` `docs/tests.md`
`docs/theme.md` `docs/v2.md`

Kody-stored skills: load them as `.kombai/rules/kody-skills.md` says.

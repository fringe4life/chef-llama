# Fix round

Run one cloud-agent pass per round on the PR branch.

1. Pass the PR URL, branch, Scope globs, batched **fix** findings (file, line, finding). Commit as `Coinnich <9681404+fringe4life@users.noreply.github.com>` with trailer `Co-authored-by: Coinnich <chefllamanz@gmail.com>`.
2. Edit only paths inside Scope, run the repo's checks, commit, and push to the PR branch. Never open a second PR or rebase published history.
3. Reply on each fixed thread with the commit SHA, then resolve the thread.

## Stop rule

`bun scripts/babysit-pr/rounds.ts` reads `round N: checks=A threads=B` notes (failing checks plus open in-scope threads at the start of each round). Three consecutive rounds that do not reduce the total return `stop`: add label `needs-ruling`, route the question to the Chef Llama Project Coordinator so the Coordinator informs Coinnich, convert a Ready PR back to Draft, and report what kept failing.

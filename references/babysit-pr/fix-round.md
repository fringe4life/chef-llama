# Fix round

Run one cloud-agent pass per round on the PR branch.

## Guard (before starting and before every push)

1. Before spawning a fix run, run `bun scripts/babysit-pr/guard.ts --pr <number> --phase start --run-id <runId> --guard-json <file>`. Pass the `fixRun` object from `inspect-pr` (or `getInFlightFixRun` from `@fringe4life/team-queue/prs`) as the guard JSON.
2. Exit 3 means stop. `reason` is `already-merged`, `already-closed`, `in-flight`, `head-changed`, `lost-claim`, or `claim-released`. Do not spawn, commit, or push.
3. Claim the run with `claimFixRun({ repo, prNumber, headSha, runId })` before editing. If `acquired` is false, stop.
4. Immediately before push, rerun the guard with `--phase push --start-head <sha seen at start>` and fresh PR state. Push only on exit 0.
5. Release with `releaseFixRun({ repo, prNumber, runId })` when the round ends, including when it stops early.

1. Pass the PR URL, branch, Scope globs, batched **fix** findings (file, line, finding). Commit as `Coinnich <9681404+fringe4life@users.noreply.github.com>` with trailer `Co-authored-by: Coinnich <chefllamanz@gmail.com>`.
2. Edit only paths inside Scope, run the repo's checks, commit, and push to the PR branch. Never open a second PR or rebase published history.
3. Reply on each fixed thread with the commit SHA, then resolve the thread.

## Stop rule

`bun scripts/babysit-pr/rounds.ts` reads `round N: checks=A threads=B` notes (failing checks plus open in-scope threads at the start of each round). Three consecutive rounds that do not reduce the total return `stop`: add label `needs-ruling`, route the question to the Chef Llama Project Coordinator so the Coordinator informs Coinnich, convert a Ready PR back to Draft, and report what kept failing.

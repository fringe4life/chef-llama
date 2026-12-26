# PR queue and promotion

The PR queue is the second table in `@fringe4life/team-queue` (the `prs` export). Only PRs linked to a team-queue work item are in it.

## Promote

Run only when the repo has no Ready PR. Every step is safe to repeat.

1. Collect waiting Drafts from the PR queue with their priority, `blast:*` labels, lines changed, blocked state, base branch, work item `blockedBy`, and queued time. Refresh missing blast labels with `bun scripts/babysit-pr/blast-radius.ts --pr <number>`.
2. Run `bun scripts/see-pr-through/pick-next.ts <entries.json>`. It keeps only waiting Drafts that are not blocked (`needs-ruling`, `needs-clarity`), whose base is the default branch, and whose work item is not `blockedBy` unfinished work. It orders them:
   1. priority copied from the work item: `urgent`, `high`, `normal`, `low`;
   2. aged first: a Draft waiting more than 1 day goes ahead of younger Drafts of the same priority, oldest aged Draft first;
   3. smaller blast radius first: `small`, `medium`, `high`;
   4. smaller PR size first (lines added plus deleted);
   5. oldest first.
   Blast radius never sets priority; it only breaks ties between equal priorities.
3. Bring the picked PR up to date with GitHub Update branch (merge the default branch into the PR branch). Never rebase or force-push.
4. Mark it Ready and record it as the Ready entry. If it is already Ready, stop.
5. Wake PR Fixer for it.

## Blocked Ready PR

A Ready PR that gets `needs-ruling` or `needs-clarity` goes back to Draft, keeps the question, and gives up the Ready slot; then promote as above. After Coinnich rules, it rejoins the waiting Drafts at its own priority.

## Closed PR

When a queued PR merges, mark its entry merged and close its work item as done. When a queued PR closes unmerged, mark its entry closed, leave its work item open and flag it `needs-ruling`, with the question of what happens to it, so a human decides. A work item whose `blockedBy` names a canceled item is also `needs-ruling`: it stays blocked until a human rules.

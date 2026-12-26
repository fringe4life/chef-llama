---
name: open-pr
description: Use when finished work on a branch is ready to open as a pull request.
metadata:
  visibility: "public"
---

Open a pull request whose body carries full intent, then stop. Opening the PR fires the repo webhook and wakes downstream review and merge automation directly. Each step ends on a **Done** check.

## Steps

1. **Work item.** Find the team-queue work item this PR delivers (`@fringe4life/team-queue`), and the issue it closes; if no issue exists, file one first ([issue.md](references/open-pr/issue.md)).
   Done: work item id (or "none") and issue number `#N`.
2. **Branch.** Stage intended paths only, commit by the repo's conventions, and push.
   Done: clean tree and branch on remote.
3. **Body.** Draft the PR body ([pr-body.md](references/open-pr/pr-body.md)) and run `bun scripts/open-pr/check-pr-body.ts <file>`.
   Done: exit 0.
4. **Slot.** One Ready PR per repo. List the PR numbers in the PR queue (`@fringe4life/team-queue`, the `prs` export), then run `gh pr list --state open --json number,isDraft | bun scripts/open-pr/slot.ts --linked <numbers>`.
   - `ready`: open with `gh pr create --title "<type>: <summary>" --body-file <file>`.
   - `draft`: open with `gh pr create --draft ...`.
   - Either slot: if the PR is linked to a work item, add it to the PR queue, linked to that item and copying the item's priority. Record a `ready` PR as the Ready entry and a `draft` PR as a waiting Draft. A Ready PR must be in the queue too, so `see-pr-through` sees it close and promotes the next Draft.
   - No work item: do not add the PR to the PR queue. Only PRs linked to a work item enter the queue, so Dependabot and other bot PRs never take the Ready slot.
   Done: PR URL returned, and slot (`ready` or `draft`) known.
5. **Stop.** Leave the work item open; opening the PR does not finish it. Reply with the PR URL, slot, and closed issue number. Promoting queued Drafts is `see-pr-through`'s job; CI, review triage, and gate-based merging run after the wake.

## References

| File | Read when |
| --- | --- |
| [issue.md](references/open-pr/issue.md) | No issue exists yet for this PR |
| [pr-body.md](references/open-pr/pr-body.md) | Writing the PR body before running the check |

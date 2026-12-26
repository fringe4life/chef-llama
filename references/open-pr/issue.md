# Issue first

Every PR closes an issue (including setup and chore PRs). File one before opening the PR when none exists.

```example
gh issue create --title "chore: add PR tier config" --body "Goal: ...

Acceptance:
- ...

Docs: none"
```

Include **Goal** (one sentence), **Acceptance** (checkable bullets), and **Docs** (relevant topic files or ADRs, or `none`). Put the new number in the PR's `Closes #N` line.

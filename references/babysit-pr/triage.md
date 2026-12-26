# Triage

Classify every open finding (review threads, failed checks, automated reviews, humans) into one outcome.

| Outcome | Test | Action | Artifact |
| --- | --- | --- | --- |
| **fix** | inside Scope, real, caused by this diff or goal | batch into the fix round | commit SHA cited in thread reply |
| **defer** | real but outside Scope | `gh issue create` titled "follow-up: <finding>" linking PR and thread; reply `tracked in #N`; resolve thread | issue number |
| **dismiss** | false positive, already handled, or misread | reply with reason and resolve thread; if the same rule repeats, suggest a `REVIEW.md` line | reason text |
| **rule** | requires choosing between designs or clarifying intent | add label `needs-ruling` (options) or `needs-clarity` (unclear intent); comment the question once; route a `needs-ruling` question to the Chef Llama Project Coordinator, which informs Coinnich | label on PR |

## Decision order

1. Outside Scope? **defer**, regardless of severity.
2. Real issue? No: **dismiss**.
3. Fixable without a design call? Yes: **fix**.
4. Otherwise **rule**.

## Rules

- Never commit a **defer** on this PR, however small.
- Never resolve a thread before its artifact exists.
- After a **rule**, finish triaging remaining findings, convert the PR back to Draft if it holds the Ready slot, then stop for human input.

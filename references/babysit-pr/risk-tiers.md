# Risk tiers and blast radius

Run `bun scripts/babysit-pr/blast-radius.ts --pr <number>`. It reads `docs/agents/pr-tiers.json` when present, otherwise uses its built-in defaults, and prints the door, the blast size, and the final tier with reasons. `bun scripts/babysit-pr/risk-tier.ts --pr <number>` alone prints only the path tier.

| Tier | Rule | Review | Merge gate |
| --- | --- | --- | --- |
| **low** | every changed file matches the `low` allowlist | CI only; skip deep review | auto-merge when gates pass |
| **medium** | any file outside `low` and none matching `high` | deep review | auto-merge when gates pass |
| **high** | any file matches `high` | deep review; triage every finding | merge when the gates pass |

High beats low. Unmatched files default to **medium**, never **low**. Any PR carrying `needs-ruling` or `needs-clarity` always holds for human merge regardless of tier.

## Blast radius labels

The script writes these labels over the REST issues/labels API (`gh api`), not `gh pr edit --add-label`, which fails in Cloud Agents with `GraphQL: Resource not accessible by integration`. Never pick or edit them by hand. A later run recomputes them and corrects hand edits. A missing `## Blast Radius` section is not an error: the script computes and applies the labels.

| Label | Rule |
| --- | --- |
| `door:one-way` | the diff touches a `high` path in `docs/agents/pr-tiers.json`, or (when it does not) the body's `Door:` line says `one-way` |
| `door:two-way` | otherwise |
| `blast:small` | 0 caller files outside `## Scope` |
| `blast:medium` | 1 to 4 caller files outside `## Scope` |
| `blast:high` | 5 or more caller files outside `## Scope` |

Caller files are the direct consumers of exports in changed files, from type-aware Fallow (`fallow dead-code --symbol-impact <file>:<export> --type-aware`), minus changed files and tests. Size thresholds are draft defaults Coinnich can change. If Fallow or its type-aware companion is missing, no `blast:*` label is written and the output says why. Both ship as dev dependencies (`fallow`, `fallow-type-aware`); `.cursor/environment.json` runs `bun install --frozen-lockfile` so Cloud Agents have them. The script resolves `node_modules/.bin/fallow` first, then `fallow` on `PATH`, and checks the companion with `fallow setup type-aware status`.

Seed the lifecycle labels (`needs-ruling`, `needs-clarity`, `door:*`, `blast:*`) with `bun scripts/babysit-pr/init.ts --github <owner/name>`. It is idempotent and uses REST. If the Cloud Agent token cannot write labels, apply them with Kody `@fringe4life/see-pr-through/apply-pr-labels` and seed them with `@fringe4life/see-pr-through/seed-labels`.

Blast radius only raises the tier, never lowers it: `door:one-way` or any caller outside Scope raises it to at least **medium**; a high path makes it **high**. The tier sets how deep the review goes. It never holds a merge; only `needs-ruling` or `needs-clarity` holds a PR for a human.

In the team queue, blast radius never sets priority. It only breaks ties between waiting PRs with the same priority: a Draft waiting more than 1 day first (oldest aged Draft first), then smaller blast first (`small`, `medium`, `high`), then smaller PR size (lines added plus deleted), then oldest first.

## Repo overrides

Edit `docs/agents/pr-tiers.json` to override `low` or `high` per repo (a missing key keeps the built-in default):

```example
{
  "low": ["docs/**", "*.md", ".kombai/canvas/**", "design/**"],
  "high": [".github/workflows/**", "**/auth/**", "**/migrations/**", "infra/**"]
}
```

Patterns without a slash match the file name in any directory.

## Deep review

Run the repo's deep reviewer (scoped to the PR base or pathspecs) only on **medium** and **high** PRs, then triage its findings like any other.

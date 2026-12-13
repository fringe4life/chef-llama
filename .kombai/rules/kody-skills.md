# Kody-stored skills for Chef Llama

Some agent skills for this repo are stored in private Kody packages, not in this repo.
All `@fringe4life` packages stay private. Never publish them to the Kody community.
Repo-specific skills `feature`, `coordination`, and `brands` live in the private `@fringe4life/chef-llama` Kody package.
`design-briefs` uses the private general code package `@fringe4life/design-briefs` (repo-agnostic, scoped by `repo: "chef-llama"`).

## Cursor agents (Kody connector available)

Load a skill with the Kody `search` tool, passing the exact entity:

- `feature`: any feature, or code under `src/features`.
  `search({ entity: "package:@fringe4life/chef-llama#skills/feature/SKILL.md" })`
- `coordination`: who does what, commit identity, PR flow, and decisions living in docs/.
  `search({ entity: "package:@fringe4life/chef-llama#skills/coordination/SKILL.md" })`
- `brands`: Valibot brands (`RecipeId`, `UserId`, `DietId`, `RecipeSlug`) enter only through a schema; no casts. Planned `chef/no-brand-cast` lands with the scaffold.
  `search({ entity: "package:@fringe4life/chef-llama#skills/brands/SKILL.md" })`
- `design-briefs`: pull and update open Chef Llama design critiques from `@fringe4life/design-briefs`.
  `search({ entity: "package:@fringe4life/chef-llama#skills/design-briefs/SKILL.md" })`
- `see-pr-through`: driving a PR through CI and reviews (never merges unless Coinnich asked).
  `search({ entity: "package:see-pr-through#skills/see-pr-through/SKILL.md" })`

## Fallback when Kody is not available (Kombai and others)

Kombai loads this file automatically as a Project Rule. Use these short summaries instead.

### feature (summary)
- Feature code lives in `src/features/<kebab-name>/`. Sibling features never import each other;
  shared code goes in `src/shared/` or `src/lib/`. No empty folders, no v2 placeholders.
- Valibot schemas live in `src/lib/schemas/*` (`#lib/schemas/*`). `#lib/server/*` is server-only.
- All CSS is StyleX plus `src/lib/theme/tokens.css`. Typography is a closed set of 14 variants;
  weights are 400 and 700 only. No raw colours, lengths or z-index.
- Workers Cache is on; the default is `private, no-store`. Cache only through `publicCache(...)`.
- Use bun and exact dependency versions. Decisions live in the `docs/` topic files, written inline.

### coordination (summary)
- Routing: UI goes to Critiquito, code to Engineering Lead, preview QA to QA Tester, and
  updates go through the Chef Llama Project Coordinator.
- Identity: noreply author and committer, one Co-authored-by trailer, never a personal email.
  Kody git-lane commits default to the Kody account email, so set `user.email` to
  `9681404+fringe4life@users.noreply.github.com` in that clone first. Avoid Kody
  `repoCommit` for repo-backed packages: it has no author field.
- PRs: open ready for review, run see-pr-through, squash pinned to the head. No merge, payment
  or email without Coinnich's own-words yes. No force-push or rebase.
- Decisions: they live in the `docs/` topic files and are indexed in `docs/DECISIONS.md`;
  comments are context only.

### brands (summary)
- Four Valibot brands: `RecipeId`, `UserId`, `DietId` (lowercase Crockford ULID, distinct tags so
  entity IDs cannot be swapped) and `RecipeSlug`. Schemas live in `#lib/schemas/*`.
- A brand enters a value only through its schema (matcher, `parse`, `safeParse`, `is`). No cast
  to a brand. Mints parse their own output. Serialization erases a brand; parse again on receive.
- Planned enforcement: `chef/no-brand-cast` (lands with the app scaffold). Until then, treat
  `as RecipeId` / `<UserId>` as a review miss. Decisions live in `docs/data.md`.

### design-briefs (summary)
- When Coinnich asks to pull or work on design critiques or briefs, call Kody `execute`
  importing from `@fringe4life/design-briefs`. Scope every call with `repo: "chef-llama"`.
- `list({ repo: "chef-llama", status: "open" })` shows queued critiques; `get({ id })`
  returns full details (screens, ranked fixes, docRefs).
- `updateStatus({ id, status: "in-progress" })` when starting a brief.
  `updateStatus({ id, status: "done", canvasPath, note })` when finished, or `"dismissed"` if dropped.

### see-pr-through (summary)
- Watches a PR through inbound GitHub webhooks. Never poll GitHub, never post PR comments.
- Merge only if `userAskedToMerge` is true, which means Coinnich explicitly asked. Otherwise wait.

The `docs/` topic files stay the source of truth for decisions; these summaries only point to skills.

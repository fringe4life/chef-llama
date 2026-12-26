# Which skills

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/skills.md#which-skills](../skills.md#which-skills)

## Decision

| Skill | Why |
|---|---|
| `setup-matt-pocock-skills` | One-time repo setup (above). |
| `grilling`, `grill-with-docs` | Align on a plan before building; `grill-with-docs` also sharpens the glossary. |
| `domain-modeling` | Keeps `GLOSSARY.md` terms tight (ADRs hold the settled choices). |
| `writing-for-agents` | For editing `AGENTS.md`, skills and topic files. |
| `research` | Cited research notes from primary sources. |
| `codebase-design`, `improve-codebase-architecture` | Deep modules at clean seams. The scheduled architecture-hunt Automation is dropped; a human may still run `improve-codebase-architecture` (see [factory.md](../factory.md)). |
| `tdd` | Red-green-refactor at the test seams in [tests.md](../tests.md). |
| `retro` | Human-invoked skill, not a scheduled Automation (see [factory.md](../factory.md)). |

- **Not installed:** the issue-process skills (`to-spec`, `to-tickets`, `triage`, `wayfinder`, `implement`, `implement-spec`), because tasks and decisions are handled by the ADR and topic-file model; `misc/setup-pre-commit` (it sets up Prettier, and this repo's pre-commit is ESLint via lint-staged, see [lint.md](../lint.md#pre-commit-husky--lint-staged)); `misc/git-guardrails-claude-code` (Claude Code only; the Cursor shell guard covers it, see [cursor-hooks.md](../cursor-hooks.md)).
- **No "deslop" skill.** Its job (cleaning up AI-style code) is done by **ESLint**: `eslint-plugin-slop` plus the `chef/*` rules and the rest of the config, enforced in the editor, the Cursor hooks, pre-commit and CI (see [lint.md](../lint.md#eslint-plugin-slop-kept)). It is also no longer in the upstream repo.

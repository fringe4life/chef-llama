# PR body

Use exact heading names; `bun scripts/open-pr/check-pr-body.ts` enforces them.

```example
## Context
Closes #12
Goal: one sentence stating what is true after merge
Docs: docs/topics/example.md, docs/adr/0001-example.md

## Scope
- `src/lib/example/**`
- `docs/**`

## Summary
What changed and why in 2-5 lines.
Door: two-way

## Test plan
Commands run and their results.
```

- **Closes.** One `Closes #N` per issue the PR finishes.
- **Docs.** Link relevant topic files and ADRs, or write `none` when none apply.
- **Scope.** Globs for the paths this PR may touch. Findings outside these globs become follow-up issues rather than commits on this branch. Caller files outside these globs count toward blast radius.
- **Door** *(optional).* `Door: one-way` when the change is hard to reverse after merge (schema, public API, data format), otherwise `two-way`. A script writes the `door:*` label and overrides this line when the diff touches a high path. Do not write a blast size; the script computes it.
- **Proof** *(optional).* Evidence the change works, when worth showing.
- **Test plan.** Commands actually run and their results.

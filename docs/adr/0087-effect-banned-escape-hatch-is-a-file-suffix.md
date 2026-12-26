# `$effect` banned; escape hatch is a file suffix

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#effect-banned-escape-hatch-is-a-file-suffix](../lint.md#effect-banned-escape-hatch-is-a-file-suffix)

## Decision

- `chef/no-effect-rune` (`error`): bans `$effect`, `$effect.pre` and `$effect.pending`. `$effect.tracking()` is allowed for now.
- Allowed **only** in files whose basename matches `*.hazardous.svelte`, `*.hazardous.ts` or `*.hazardous.svelte.ts`. There is no path allowlist.
- Use instead: `$derived`, event handlers / actions / invokers, `{@attach}`, `onMount`, `load` / remotes.
- The first real use of the hatch is the StyleX dev runtime: `$effect` lives in `src/lib/theme/stylex-dev-runtime.hazardous.svelte.ts` (a rune module; a plain `.hazardous.ts` would not be compiled by Svelte) and is called **synchronously during component init** from `src/routes/+layout.svelte` (see [theme.md](../theme.md#stylex-dev-runtime)). The rule itself already no-ops on a hazardous filename (`isHazardousFilename`). Belt: a files-override turns the rule off in the same hatch globs (not a path allowlist, and not only this one file — any future hatch file matches too):
  ```js
  // Ban (default). Selector: CallExpression where the callee is Identifier[name='$effect']
  // or MemberExpression $effect.pre / $effect.pending ($effect.tracking is allowed).
  { rules: { "chef/no-effect-rune": ["error", { allowTracking: true }] } },
  // Needed so *.svelte.ts rune modules parse (eslint-plugin-svelte docs).
  {
    files: ["**/*.svelte", "**/*.svelte.ts", "**/*.svelte.js"],
    languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: [".svelte"] } },
  },
  {
    files: ["**/*.hazardous.ts", "**/*.hazardous.svelte", "**/*.hazardous.svelte.ts"],
    rules: { "chef/no-effect-rune": "off" },
  },
  ```
  Box-tested 16 Nov 2026 NZDT with the real `chef/no-effect-rune` and `svelte-eslint-parser` + `@typescript-eslint/parser`: `$effect` in `stylex-dev-runtime.hazardous.svelte.ts` is clean; a correct `+layout.svelte` that only calls `stylexDevRuntime()` is clean; the official inline `$effect` in a non-hatch layout fails; the same `$effect` in `not-hazardous.svelte.ts` fails.
- **Hazardous-file CI**: `flag-hazardous-files.yml` runs on `pull_request`.
  - It looks for added or renamed hatch files.
  - On a match: `hazardous` label + sticky comment, and a job summary on every run. It does not fail the job.
  - Permissions: `contents: read`, `pull-requests: write`, `issues: write`.
  - Never `pull_request_target` + head checkout.

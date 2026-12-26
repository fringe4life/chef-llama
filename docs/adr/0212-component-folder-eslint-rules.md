# Component-folder ESLint rules

- Status: Accepted
- Date: 2026-12-26
- Topic: [docs/lint.md#component-folder-layout](../lint.md#component-folder-layout)

## Decision

Coinnich signed off these local `chef/*` rules on ESLint 10 flat config.
Keep `@stylexjs/enforce-extension` at `error`. The plugin lives in `eslint/`
(Fallow zone `chef-eslint`; it does not import app zones).

### `chef/stylex-file-roles`

- Fail on any `stylex.create(...)` call inside a `*.stylex.ts` file, even unexported.
- Shared StyleX recipes (non-`.svelte` `.ts` files that call `stylex.create(...)`,
  excluding tests) must use the `*.styles.ts` filename suffix.
- Fail on `defineVars`, `defineConsts`, or `defineMarker` inside a `*.styles.ts` file.
  Those APIs belong in `*.stylex.ts`.
- Theme recipes: `src/lib/theme/typography.styles.ts` and `src/lib/theme/frame.styles.ts`.

### `chef/no-shadcn-layout`

- Fail on any file under a `components/ui/` path.
- Fail on a `utils.ts` file that exports `cn`.
- Fail on imports of `bits-ui`, `clsx`, `tailwind-merge`, `tailwind-variants`,
  or `$lib/components` (including subpaths).
- Do not flag ADR 0173 shadcn-style CSS token names (`--primary`, and the rest)
  in `src/lib/theme/`.

### `chef/shared-ui-layout`

- Under `src/shared/components/primitives/` and `src/shared/components/patterns/`:
  allow only `.svelte`, `.svelte.ts`, `.ts`, `.styles.ts`, and `*.test.ts`/`*.spec.ts`.
  `.svelte` component files must be PascalCase.
- Under `src/shared/`, a `*.svelte.ts` rune or attachment module must live either
  colocated in `src/shared/components/{primitives,patterns}/<Component>/` or under
  `src/shared/runes/` or `src/shared/attachments/`.
- If a colocated rune or attachment is imported from outside its own component
  folder, fail: promote it to `src/shared/runes/` or `src/shared/attachments/`
  (the second importer is the promotion trigger).
- Feature UI stays flat under `src/features/<feature>/components/`. Do not require
  `primitives/` or `patterns/` under `src/features/`.

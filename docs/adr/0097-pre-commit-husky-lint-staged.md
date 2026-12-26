# Pre-commit: husky + lint-staged

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/lint.md#pre-commit-husky--lint-staged](../lint.md#pre-commit-husky--lint-staged)

## Decision

- **husky** (v9) installs the Git hook; **lint-staged** is an exact-pinned dev dependency (keep it in `package.json` / `bun.lock`). `package.json` has `"prepare": "husky"`, so `bun install` sets the hook up locally.
- Commit-identity hooks (`.husky/prepare-commit-msg`, `.husky/commit-msg`): [ADR 0211](./0211-commit-identity-and-husky-hooks.md).
- **AGENTS.md index guard:** `bun scripts/check-agents-md.mjs` (also `bun run check:agents`). No deps. Fails when root `AGENTS.md` exceeds **30** physical lines, any nested `AGENTS.md` exceeds 40, any line exceeds 120 chars, a listed `docs/*.md` path is missing or not a regular file, a `docs/**/*.md` with a real (not fenced) `## Decided` heading is not listed, a `docs/DECISIONS.md` markdown link target is missing (file or `#` heading), or a local markdown link in `AGENTS.md` or `CONTRIBUTING.md` is missing (file or `#` heading). `--staged` reads AGENTS.md, CONTRIBUTING.md and docs from the Git index (not the working tree), so a broken working tree cannot fail a commit whose staged state is good. Non-flag argv (filenames lint-staged appends) are ignored.
- While the codebase is small, pre-commit also runs whole-project unit tests and `svelte-check --tsgo`, and `bun dedupe --check`, so failures are caught before GitHub Actions (the free allowance is 3,000 minutes/month once the repo is private; hooks can be skipped, so CI is still the gate and still runs everything). Until the full ESLint stack lands, the minimal hook runs lint-staged, an unconditional staged agents check, then `bun run test`.
- **`package.json` scripts and lint-staged:**
  ```json
  {
    "scripts": {
      "prepare": "husky",
      "lint": "eslint --cache --cache-location node_modules/.cache/eslint/ --max-warnings=0 .",
      "check": "svelte-kit sync && svelte-check --tsgo --tsconfig ./tsconfig.json --output machine",
      "check:agents": "bun scripts/check-agents-md.mjs",
      "test": "vitest run"
    },
    "lint-staged": {
      "AGENTS.md": "bun scripts/check-agents-md.mjs --staged",
      "CONTRIBUTING.md": "bun scripts/check-agents-md.mjs --staged",
      "docs/**/*.md": "bun scripts/check-agents-md.mjs --staged",
      "*.{js,mjs,cjs,ts,mts,svelte}": "eslint --fix --cache --cache-location node_modules/.cache/eslint/ --max-warnings=0",
      "*.{md,json,css}": "eslint --fix --cache --cache-location node_modules/.cache/eslint/ --max-warnings=0 --no-warn-ignored"
    }
  }
  ```
  Until ESLint lands, only the AGENTS.md / `docs/**/*.md` lint-staged entries are active. The agents check needs no ESLint. `svelte-check` is **whole-project** (no per-staged-file mode). Use **TS ~6** for `--tsgo`, not `--tsgo-experimental-api` (see [ci.md](../ci.md#type-check)). Hooks and CI call **`bun run test`** (which runs Vitest); never bare `bun test` (that starts Bun's own runner). See [tests.md](../tests.md).
- **`.husky/pre-commit`:**
  ```sh
  bunx lint-staged
  bun scripts/check-agents-md.mjs --staged
  bun run test
  ```
  Order is deliberate: lint-staged runs the `--staged` agents check when `AGENTS.md` or `docs/**` is staged; then an **unconditional** `--staged` agents check catches deletions (lint-staged may skip when only deletions are staged); then tests. Until `check` / ESLint / `bun dedupe --check` exist in the tree, the minimal installed hook is those three steps.
- **`.husky/pre-push`:**
  ```sh
  bun audit --audit-level=high
  ```
  The **same command** runs in CI. Decision: **full audit** (no `--prod` / `--production`) at `--audit-level=high`. Dev deps such as ESLint plugins and husky run on every dev and CI machine and are the supply-chain risk we care about. On the lint-floor spike (16 Nov 2026 NZDT, Bun 1.4.4) `bun audit --prod` checked **0 packages** (everything is a devDependency); a full `bun audit` found one **moderate** (`minimatch` via ESLint) and `bun audit --audit-level=high` filtered it (`1 below --audit-level=high`, exit 0). `--audit-level=high` is the noise control, not omitting devDeps. `--prod` remains a documented alias of `--production` if we ever need it; we do not use it.
- **`bun dedupe --check`** exists and is cheap (lockfile only; "Exit with code 1 if the lockfile has duplicate versions that can be removed, without changing anything"). It runs at **pre-commit**.
- **Playwright** and **Fallow** stay out of the Git hooks. Playwright needs a deployed preview ([tests.md](../tests.md#playwright)). Fallow runs in the Cursor `stop` hook and in CI ([cursor-hooks.md](../cursor-hooks.md)).
- **`svelte-check --tsgo` stays on pre-commit.** Do not move it to pre-push.
- **Timing caveats and move-later thresholds** (for other steps only). Measure a *typical* commit after a warm ESLint cache (second run, not a cold `bun install`) with `/usr/bin/time -f '%e'` (or `TIMEFORMAT='%R'; time …`) for each hook step, from a mid-size edit, and write the numbers down when proposing a move.
  - If a typical **pre-commit** exceeds **~10 seconds** because of **unit tests**, move `bun run test` to pre-push or switch it to `vitest run --changed`. Leave `lint-staged`, `bun dedupe --check` and `bun run check` (`svelte-check --tsgo`) on pre-commit.
  - If a typical **pre-push** exceeds **~60 seconds**, drop the slow step from the hook (it stays in CI). Pre-push should still run `bun audit --audit-level=high` (fast).
  - If type-aware ESLint rules alone make a typical commit slow, move those rules to a CI-only config block rather than dropping them.
- **Relation to CI:** the hooks are a local early warning, not the gate. They can be skipped (`git commit --no-verify`, `HUSKY=0`), and CI does not run them: CI installs with lifecycle scripts off, so `prepare` never runs there. CI runs the full ESLint (all files), Fallow, `svelte-check --tsgo`, unit tests, Playwright on the preview, the same `bun audit --audit-level=high`, and `bun dedupe --check` (see [ci.md](../ci.md#jobs-and-secrets)), and those are the required checks. Agents are told not to skip the hook, and the Cursor shell hook denies `--no-verify` / `HUSKY=0` (see [cursor-hooks.md](../cursor-hooks.md)).

# The hook set

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/cursor-hooks.md#the-hook-set](../cursor-hooks.md#the-hook-set)

## Decision

Why: agents get lint and Fallow feedback **while they work**, instead of at commit or in CI. husky is the commit-time net and CI is the gate; the three layers run the same ESLint config. `afterFileEdit` must not delete imports the agent is mid-adding (the Ultracite-style loop); unused-import autofix runs only at `stop`.

```json
{
  "version": 1,
  "hooks": {
    "afterFileEdit": [
      { "command": ".cursor/hooks/eslint-fix.sh", "timeout": 30 }
    ],
    "postToolUse": [
      { "command": ".cursor/hooks/eslint-report.sh", "matcher": "Write", "timeout": 30 }
    ],
    "stop": [
      { "command": ".cursor/hooks/check.sh", "timeout": 240, "loop_limit": 3 }
    ],
    "beforeShellExecution": [
      {
        "command": ".cursor/hooks/guard-shell.sh",
        "matcher": "\\bgit\\b|\\bnpm\\b|\\bpnpm\\b|\\byarn\\b|\\bbun\\b|alchemy|HUSKY",
        "failClosed": true
      }
    ],
    "preToolUse": [
      { "command": ".cursor/hooks/guard-write.sh", "matcher": "Write|Delete", "failClosed": true, "timeout": 10 }
    ],
    "beforeReadFile": [
      { "command": ".cursor/hooks/guard-read.sh", "failClosed": true, "timeout": 10 }
    ]
  }
}
```

| Event | Script | What it does |
|---|---|---|
| `afterFileEdit` (input: `file_path`, `edits`) | `eslint-fix.sh` | If `file_path` is `.ts`/`.js`/`.svelte` (or `.md`/`.json`/`.css`), run `bunx eslint --fix --cache` on that file with unused-import autofix **off**: `--rule unused-imports/no-unused-imports:off --rule unused-imports/no-unused-vars:off --rule no-unused-vars:off --rule @typescript-eslint/no-unused-vars:off` (whichever of those are enabled). Box-tested 16 Nov 2026 NZDT: a full `--fix` deleted an unused `readFile` import mid-edit; `--fix` with those rules off, and `--fix --fix-type layout`, left it. This hook cannot message or block the agent (no documented output). Always exits `0`. |
| `postToolUse` (matcher `Write`; output: `additional_context`) | `eslint-report.sh` | Report-only: run ESLint **without** `--fix` on the written path and, if there are remaining errors (including unused imports), return them in `additional_context`. Confirm the Write tool's path field when wiring the script. |
| `stop` (input: `status`, `loop_count`) | `check.sh` | When the agent finishes (`status: "completed"`): build the file list from `git diff --name-only --diff-filter=d HEAD` plus `git ls-files --others --exclude-standard`, filter to the lint-staged extensions (`.js`/`.mjs`/`.cjs`/`.ts`/`.mts`/`.svelte` and `.md`/`.json`/`.css`), then run full `bunx eslint --fix --cache --max-warnings=0 --no-warn-ignored --no-error-on-unmatched-pattern` on that list (**including** unused-import fixes). **Skip ESLint when the list is empty.** Then `bunx fallow audit --quiet` (new issues only, as in the PR gate). Optional: scan those files for secrets (gitleaks/trufflehog or the same denylist as the retro redaction) and include a hit in `followup_message`. If anything is still dirty, print `{"followup_message": "<trimmed errors>. Fix these, then stop."}`; otherwise `{}`. `loop_limit: 3` stops endless fix loops. |
| `beforeShellExecution` (input: `command`; matcher on the command text) | `guard-shell.sh` | Matcher: `\bgit\b|\bnpm\b|\bpnpm\b|\byarn\b|\bbun\b|alchemy|HUSKY`. Deny: `-f`, `--force*` and `+refspec` anywhere in `push`; `-n` and `--no-verify` on `commit`; any `core.hooksPath` override; `HUSKY=0`; `npm` / `pnpm` / `yarn`; `bun add` / `bun i` / `bun install` of a package **without an exact `@version`**; `bun add -g`. `bun install` with no package args (lockfile install) is allowed. Also deny **`alchemy deploy|destroy|dev` targeting stage `prod`** (and `production`) and **`alchemy nuke`**. Do not blanket-deny `alchemy destroy`: stages are isolated, so `destroy --stage pr-N` or `live_$USER` only removes that stage and is legitimate. Answer `{"permission": "deny", "agent_message": "…"}`. `failClosed` so a crashed guard blocks rather than allows. Reasoning: [below](./0048-alchemy-prod-and-destroy.md). |
| `preToolUse` (matcher `Write` or `Delete`; output: `permission` / `agent_message`) | `guard-write.sh` | Deny writes/deletes under `docs/archive/**`, generated trees (`.svelte-kit/**`, `dist/**`), and secret files (`.env`, `*.pem`, Infisical dumps). **Do not** blanket-deny `bun.lock`: an exact-pinned `bun add pkg@1.2.3` must be able to update it. Belt for [theme.md](../theme.md#native-overlays): **deny any Write that creates or edits `src/app.css`** (that file is not part of the app; the CSS entry is `src/lib/theme/tokens.css` imported from the root layout). ESLint `chef/no-app-css` is the matching lint gate. |
| `beforeReadFile` (input: `file_path`, `content`, `attachments`; output: `permission`) | `guard-read.sh` | Deny or redact `.env`, private keys and credential files so they do not enter the model. `failClosed: true`. The main control is keeping secrets out of the repo and the cloud env (Infisical); the hook is defence in depth. |

- **Not in the Cursor hooks:** `svelte-check`, unit tests and Playwright. Those are too slow for every `stop`. While the codebase is small they run in the Git pre-commit hook instead; Playwright stays on the deployed preview (see [lint.md](../lint.md#pre-commit-husky--lint-staged) and [tests.md](../tests.md#playwright)).
- No Ultracite/Biome hooks copied from other projects: the hooks run this repo's ESLint and Fallow only.
- Scripts are small POSIX `sh` with `jq` for JSON, committed next to `hooks.json`, and made executable.
- Cursor's built-in `/create-hook` skill can scaffold changes, but the committed `hooks.json` above is the source of truth.

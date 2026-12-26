# What Cursor hooks are

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/cursor-hooks.md#what-cursor-hooks-are](../cursor-hooks.md#what-cursor-hooks-are)

## Decision

- Scripts that Cursor runs at fixed points of the agent loop. They are configured in a **project `.cursor/hooks.json`** (committed), get JSON on stdin and answer with JSON on stdout. Project hooks run from the repo root, so script paths are `.cursor/hooks/<name>.sh`. Cursor reloads `hooks.json` on save.
- Exit code `0` uses the JSON output; exit code `2` **blocks** the action (same as `permission: "deny"`); any other failure **fails open** unless the hook sets `failClosed: true`.
- Per-hook options used here: `command`, `timeout` (seconds), `matcher` (regex), `loop_limit` (for `stop`, default 5) and `failClosed`.
- **Cloud agents** run project command hooks from `.cursor/hooks.json`, including `afterFileEdit`, `beforeShellExecution`, `beforeReadFile`, `preToolUse`, `postToolUse` and `stop`. They do **not** run `sessionStart`/`sessionEnd`, the MCP hooks or user-level `~/.cursor/hooks.json`, and hooks don't run during a cloud agent's early read-only turns. So everything below lives in the project file and uses only those events.

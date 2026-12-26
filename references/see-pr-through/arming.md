# Arm the watch

## Run locally

The Kody CLI's `execute` runs on this machine by default (`--remote` opts into hosted compute, which spends worker compute). Local runs cost zero and take the same `kody:@` imports.

```example
bunx @kodycodes/cli@latest execute --file mod.ts --params '<json>'
```

Not signed in: call `api` with `cliCredentialBootstrap`, run the returned command, then rerun `execute`.

## Arm once per repo

The `github` webhook moves the handoff. Subscribe this chat so a local agent sees the settled decision without a new run. An HTTP wake (`pr-wake-url`) starts a new run when away. Arm once per repo — never mint a second URL for a second PR.

| Piece | Scope | How often |
| --- | --- | --- |
| `github` webhook enabled | one minted URL, one person | once; kept across remint and rotate |
| hook installed on a repo | per repo | once per repo |
| this-chat subscribe | this conversation, this PR | every `wait` when the host can |
| `pr-wake-url` / `pr-wake-auth` mapped | per need key, `automation` mode only | once |
| `wake-test` | package, `automation` mode only | once, after mapping |

### Event paths

| Path | What it is | Default |
| --- | --- | --- |
| This chat | Host GitHub CI/PR subscribe tools | Yes, when those tools exist |
| Next contact | Human or agent opens this chat again (`foreground`) | When subscribe tools are absent |
| New run | HTTP POST to `pr-wake-url` (`automation`) | When the user asked to be woken away from this chat |

A Kody HTTP wake never lands in an already-open chat; it always starts a new run. An unmapped `pr-wake-url` is a defect only in `automation` mode.

### Subscribe a local chat on `wait`

If this conversation has GitHub CI or PR subscribe tools, a `wait` is not done until they are armed. Subscribe CI to the PR **head** branch (`repo` + `branch`), never the default branch. Subscribe the PR itself when comments or reviews should wake this chat. Then say what you are waiting on and end the turn. On delivery, call `get-handoff` and act.

### Setup steps

1. **Webhook on.** Check `enablementList({ scope: 'mine', includeOff: true })` for `trigger_kind: 'webhook'`, `trigger_name: 'github'`, `state: 'on'`. If absent, call `webhookUrlMint({ webhookName: 'github' })` and share the `approval_url` (until approved, deliveries answer `409 enablement_not_on`). If `off`, call `enablementEnable`. If `paused`, fix `paused_reason`.
2. **Hook on this repo.** Check `webhookList` for `github` (skip this inspect when this repo is already known armed in this session). If the repo is missing, call `webhookUrlApply` with the minted `handle` pointing at `https://api.github.com/repos/<owner>/<repo>/hooks` (`integration: 'github'`, `config.url` = `{{webhookUrl}}`, `config.secret` = `{{webhookSecret}}`) for events `pull_request`, `pull_request_review`, `check_suite`, `workflow_run`, `status`, `check_run`.
3. **Wake (`automation` mode only).** Confirm `previewWake({ ...pr })` returns `wouldSend: true`, then run `wakeTest()` once to verify URL and Bearer key line up.

Report which arms are live, the mode (this-chat subscribe if the host could, `foreground` otherwise, or `automation`), and any outstanding `approval_url`.

# Logging

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ops.md#logging](../ops.md#logging)

## Decision

- **Sanctioned module.** `src/lib/server/log.hazardous.ts` is the only logging module: an Effect Logger that always passes **one flat plain object** to console (Workers Logs indexes object keys; never `JSON.stringify` a string), plus a tiny `log.debug/info/warn/error` helper for hooks and glue. Level → console method: `error`/`fatal` → `console.error`, `warn` → `console.warn`, `debug`/`trace` → `console.debug`, else `console.log`.
- **`no-console` hatch.** Console is allowed only in `*.hazardous.ts` / `*.hazardous.svelte` / `*.hazardous.svelte.ts` (same suffix as `$effect`) and `scripts/*.mjs` (synthetic check / CI stdout — decided). Lint details: [lint.md](../lint.md). The hazardous-files CI flag catches new logging modules. `hooks.server.ts` has no console exemption; cache-guard prod hits go through `log.error`.
- **Request annotations** (attached once in `hooks.server.ts` / Effect edges): `requestId` (`cf-ray` or `crypto.randomUUID()`), `rayId`, `route` (= `event.route.id`), `stage`, `appEnv`, `userHash` (HMAC-SHA-256 truncated to 16 hex, never the raw id, email, IP, session, prompt or recipe).
- **Levels (detailed-logs switch).** `LOG_LEVEL` = `Info` on prod and `Debug` on `pr-{n}` previews and locally (case-sensitive Effect Config values). Redeploy a stage with `LOG_LEVEL=Debug` to switch detailed logs on temporarily. No per-request "debug me" header in v1.
- **Sampling.** Logs `head_sampling_rate` is 1 on previews and 1 on prod at launch. Prefer cutting noise over sampling (sampled-out requests appear to lose errors too).
- **Scope.** Workers Logs + Workers Issues + Analytics Engine only. No Tail Worker or Logpush in v1.
- **Client logging: none in v1** (decided). The `hooks.client` `handleError` beacon is a **v2-or-later** option ([v2.md](../v2.md)).
- **What to log.** One `info` per meaningful domain event (generate started/finished with neurons and ms, credit hold/settle/release, webhook handled). `warn` for expected-but-notable; `error` for real failures only — not expected 402s.
- **Over- vs under-logging:**
  - **Always log:** errors with context, auth and credit state changes, AI calls (model, tokens, latency), cache-guard hits and Stripe webhooks.
  - **Never log:** PII, secrets, full prompts or recipes (log a length or hash), bodies, or per-item loop lines.
  - **Limits:** cut noise before sampling. 256 KB per request is shared by all logs, so one big dump can hide an error. Log errors before optional detail.
- **Pricing.** Until 30 Nov 2026, Paid includes 20M log events/mo (+$0.60/M) with 7-day retention, and Free gets 200k/day with 3-day retention. From 1 Dec 2026 [Cloudflare Observability pricing](https://developers.cloudflare.com/observability/pricing/) (updated 11 Nov 2026) applies:
  - Paid: 50 GB ingestion/cycle (+$0.25/GB) plus 10 GB-month storage (+$0.10).
  - Free: 0.5 GB/day, then ingestion stops until 00:00 UTC.
  - So entry size matters; logs and traces share the allowance.

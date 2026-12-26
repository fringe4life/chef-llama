# Model: granite first

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ai.md#model-granite-first](../ai.md#model-granite-first)

## Decision

- v1 cook = Workers AI **`@cf/ibm-granite/granite-4.0-h-micro`** with an IBM `<schema>` prompt + **Valibot** decode, **no `@effect/ai`**. `stream: true`. **`max_tokens` 768** is the hard cap (granite's default is 256, so set it explicitly).
- If granite's JSON-schema output proves unreliable, a backup model is needed (selection tracked under `doc:ai`).
- **Why Valibot:** it is much smaller, and the same schemas run in remote-function args, the Recipe decode and `drizzle-orm/valibot`. Size matters for the Worker and the `/pantry` ~43 KB JS budget.
- **Likely future validator: ArkType v3.** Measured **26 Nov 2026** with `arktype@3.0.0-rc.8` and `@ark/aot@3.0.0-rc.8` (npm `next`; `latest` still `2.2.10`). `@ark/aot/unplugin`'s `precompile.vite()` emits standalone validators that import only `arktype/runtime`, avoid runtime `new Function`, and work in workerd. Same Recipe schema ≈ **1.7 KB brotli** (including the Standard Schema interface remote functions need) vs Valibot **1.9 KB** (about **0.3–0.6 KB smaller** per schema). **Why not yet:** still an RC with open compiler bugs; Drizzle ArkType schemas cannot be precompiled (would ship ~90 KB of the full lib, or need hand-written schemas). Revisit when 3.0 is stable and Drizzle schemas precompile. Remote functions take any Standard Schema validator, so a later switch stays contained to `#lib/schemas/*`. **Valibot stays for v1.**
- `@cf/meta/llama-3.1-8b-instruct` is gone; the fp8 8B is removed on **20 Nov 2026**. Nothing in v1 uses it or Effect Schema / Effect `LanguageModel`.
- Call the model through the Alchemy `Cloudflare.Workers.AI()` binding, or `env.AI.run` wrapped in `Effect.tryPromise`. **Do not** route the cook through `@effect/ai` / `@effect/ai-cloudflare`.

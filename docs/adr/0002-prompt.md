# Prompt

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ai.md#prompt](../ai.md#prompt)

## Decision

- JSON-only output (no markdown, so the App binds `have`/`need`/`steps` without parsing prose). One compact few-shot example. A **tiny staple list** in the prompt (the model has no product meaning for "staple").
- `max_tokens` truncates; it does not make steps short. Conciseness comes from the prompt and the schema: 6–8 one-clause steps of about 80 characters at most, with 768 as the safety net. Measured: a compact minified 8-step swap Recipe is about 120–160 tokens, a "fat" pretty one about 270–360 tokens, so 512 would truncate and 768 is the default.
- Chips with `cooked: true` are sent as cooked. The cook method reheats or assembles them (added late) and never prepares them from raw. Highlight them in have/steps.
- **Skill** (Diet field + this-run toggle) goes into the prompt: it steers **technique choice**, **step detail**, whether steps may run **in parallel**, and **time estimates**.
- **Method / devices** (Diet fields + this-run toggles; devices owned from `/onboarding`) constrain the cook gear and feasibility. Schema: [data.md](../data.md#query-layer-and-validation). Product intent: [product.md](../product.md#diet). Steps and `minutes` must fit those devices and the Cook’s time target ([product.md](../product.md#quality-publish-gates)).
- **Staples** in the prompt come from the Cook’s active staples list ([product.md](../product.md#staples)). The prompt lists each ingredient once.

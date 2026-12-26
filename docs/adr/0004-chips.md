# Chips

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ai.md#chips](../ai.md#chips)

## Decision

- In-process string canonicalizer in `src/shared/`: split, NFKC + lowercase, strip quantities, units and prep adjectives, a tiny closed NZ synonym map, dedupe, max 16 chips. Generate requires **≥3 non-staple** pantry chips (staples do not count toward the minimum — see [product.md](../product.md#staples)). Leftovers become `{ "name": "rice", "cooked": true }`. Sentence-like paste is rejected.
- Synonym map target: the committed NZ pantry seed (`data/ingredients/nz-pantry.json` — slugs, aliases, intrinsic flags, parent links, derived vegan/vegetarian). Wiring the seed into the canonicalizer is tracked under `doc:data` / `doc:ai`; until then the tiny map stands.
- Staple dedupe (UI and server): [product.md](../product.md#staples).
- No model rewrite, no embedding and no CRF parser for chips in v1. Clairic for sentence-like paste is v2/v3 (see [v2.md](../v2.md)).

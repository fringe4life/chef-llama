# Databases and region

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#databases-and-region](../data.md#databases-and-region)

## Decision

- Two D1s: **`AUTH_DB`** (Better Auth tables only) and **`RECIPES_DB`** (recipes with publish/visibility, save ledger, Vectorize source of truth). No cross-DB foreign keys. Popular ingredient-set source rows are **v2** ([v2.md](../v2.md)).
- Both D1s `primaryLocationHint: "oc"`. Do **not** set `placement.region` to `aws:ap-southeast-2`.
- Binding names: `AI`, `AUTH_DB`, `RECIPES_DB`, `RECIPES_INDEX` (Vectorize), `JOBS` (Queue), `CREDITS`, `DIET`, `SAVED` (DO). KV `POPULAR` is **not required in v1** (Recent is a D1 date query; Try me is committed code). Omit until v2 Popular ingredients.

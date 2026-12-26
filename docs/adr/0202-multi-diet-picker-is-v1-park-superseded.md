# Multi-Diet picker is v1 (park superseded)

- Status: Accepted
- Date: 2026-11-21
- Topic: [docs/v2.md#decided-as-v2-with-the-v1-guard](../v2.md#decided-as-v2-with-the-v1-guard)

## Decision

~~Multi-Diet picker UI~~ **Superseded 21 Nov 2026 (Coinnich):** multi-Diet is **v1** — Diet switcher on `/pantry`, add/rename/edit/delete, Recipe records Diet; avoid list always wins (see [product.md](../product.md#diet)). *Parked text kept for history:* the picker sets the active Diet; chips still override it for one run

**v1 guard:** The Diet DO already stores rows + `active_diet_id`; Generate reads one `getActive()` row (see [data.md](../data.md#diet-lives-in-a-durable-object)).

# Query layer and validation

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/data.md#query-layer-and-validation](../data.md#query-layer-and-validation)

## Decision

- **Drizzle** on D1 (`Drizzle.D1`) and on SQLite DOs (`Drizzle.DurableObject`), copying dollar-holler's Worker stub pattern. **Valibot** (Standard Schema) for remote-function args, Recipe JSON, Diet fields and `drizzle-orm/valibot`.
- **Not** Effect SQL or `effect/Schema`. Effect is used for typed errors (see [lint.md](../lint.md#effect)). Reylo is parked.
- **Superforms is not used.** Forms go through Kit **remote functions** with Valibot schemas in `#lib/schemas/*` (see also [ai.md](../ai.md#decided)).
- Diet cooking gear (canonical schema; product intent [product.md](../product.md#diet); prompt [ai.md](../ai.md#prompt)):

  ```ts
  method: v.picklist(['fry-pan','saucepan','oven','air-fryer','slow-cooker','pressure-cooker','grill','no-cook'])
  devices: v.optional(v.pipe(v.array(methodEnum), v.maxLength(3)))
  ```

  Intent: primary `method` plus an optional second device; schema `devices` max length is 3.

# Quality (publish gates)

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/product.md#quality-publish-gates](../product.md#quality-publish-gates)

## Decision

Publish to Recent only when:

- The Recipe is **complete** and **schema-valid** (Valibot).
- Steps **fit the Cook’s devices and time** (from Diet / onboarding / this-run).
- Skip **near-duplicate** canonical pantries (same sorted ingredient ID set already listed recently — exact window Open).
- **Optional:** require a **“cooked it”** confirmation or a **rating** before listing (whether required in v1 is tracked under `doc:product`).

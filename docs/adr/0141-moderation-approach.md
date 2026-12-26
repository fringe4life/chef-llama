# Moderation (approach)

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/product.md#moderation-approach](../product.md#moderation-approach)

## Decision

Recorded as the **v1 approach** (thresholds and exact model IDs may tighten in Open):

1. **Canonical ingredient IDs only** for pantry input that can publish. Unmatched free text is **held for review**, not listed on Recent.
2. **Safety classifier** (e.g. Llama Guard on Workers AI) on title and any free text **before** publish.
3. **Blocklist** for slurs and URLs in title / free text.
4. **Report** button on public recipes: after **N** reports the listing **hides** until reviewed (exact N Open).
5. **Rate limits** on new accounts for Generate / publish (see [security.md](../security.md)).

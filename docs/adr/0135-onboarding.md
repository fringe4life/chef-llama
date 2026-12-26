# Onboarding

- Status: Accepted
- Date: 2026-11-25
- Topic: [docs/product.md#onboarding](../product.md#onboarding)

## Decision

- First-run setup is an **`(app)` route `/onboarding`**, not a blocking dialog on `/pantry`. New Cooks land here after sign-in before the first Generate.
- Creates Diet #1 and explains **publish defaults** clearly (free-tier recipes go to **Recent** unless opted out later as a paid Cook — see [Publish and privacy](./0140-publish-and-privacy.md)). The same explanation appears on cook / pantry pages.
- **Devices owned** drive time and feasibility: onboarding captures which cooking devices the Cook has; that informs Diet `method` / `devices`, time estimates, and whether a Generate’s steps fit the gear.
- Cooks **choose and customise staples** (their own on-hand list — not a fixed app catalogue). Exact edit UX is tracked under `doc:product` (see [Staples](./0136-staples.md)).
- Later Diet add / rename / edit / delete can reuse onboarding fields in a dialog or a short form on `/pantry` (not a second onboarding pass).

# One SvelteKit app, Fallow `bulletproof`

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/folder-organisation.md#one-sveltekit-app-fallow-bulletproof](../folder-organisation.md#one-sveltekit-app-fallow-bulletproof)

## Decision

- **One SvelteKit app** under `src/`, with architecture enforced by Fallow's **`bulletproof`** preset in [`.fallowrc.jsonc`](../../.fallowrc.jsonc). Zones: `app` (`src/routes/**`), auto-discovered `features/*` (`src/features/*`), `server` (`src/lib/server/**`), `theme` (`src/lib/theme/**`), `shared` (files directly in `src/shared/`). `src/shared/components/**` is not `shared`. Sibling features must not import each other.
  - One-way UI: `primitives` (`src/shared/components/primitives/**`) may import `shared` and `theme` only. `patterns` (`src/shared/components/patterns/**`) may import `primitives`, `shared`, and `theme`. `shared` may import `theme`. `server` may import `shared` and `theme`. Neither UI zone may import `features`, `app`, or `server`.
  - Rejected presets: `layered`, `hexagonal`, `feature-sliced`.
- **No Turborepo in v1.** A single Alchemy + Vite project with the CI install cached (`actions/cache` on the bun store, see [ci.md](../ci.md)), and one Kit `check` script. Fallow `bulletproof` globs are flat `src/**` and would need custom zones across Turbo `packages/*`, which is one more reason to stay one app.
- **Sengi stays** as the PR CI runner (see [ci.md](../ci.md#runners)), independent of Turbo.
- **No empty folders.** A folder exists only when it has v1 code. No placeholder slots for v2 features (photo, chat, billing, BYO AI); v2 work creates its folder when it starts (see [v2.md](../v2.md)).

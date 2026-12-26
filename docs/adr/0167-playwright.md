# Playwright

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/tests.md#playwright](../tests.md#playwright)

## Decision

- This file owns the Playwright setup: config, target, fixtures and the CI job. Other topic files link here.
- **One target: the deployed PR preview.** Playwright runs against `https://pr-{n}.preview.chefllama.nz` after `alchemy deploy --stage pr-{n}`. That is the real Alchemy-built Worker on workerd, with Workers Cache, the `csr = false` output, the preview Custom Domain and the isolated per-PR bindings, so the cache/0-JS route contract and the cook/Durable Object flows run in one project.
  - Alchemy's `Cloudflare.Website.SvelteKit` builds the app itself at deploy time (SvelteKit's Vite pipeline plus its own wrangler-free adapter, no Wrangler file), so there is no separate "production build" to serve.
  - **Not** `alchemy dev` (the Vite dev server with HMR, so it can't prove 0 JS), **not** `vite preview` (Node, not workerd) and **not** `wrangler dev` on an adapter-cloudflare build (a different pipeline from Alchemy's).
- **CI order:** (1) unit and lint (typecheck, ESLint, Fallow, Vitest, bundlewatch) → (2) `alchemy deploy --stage pr-{n}` → (3) **one** Playwright job with `PLAYWRIGHT_BASE_URL=https://pr-{n}.preview.chefllama.nz` and the CI Access service-token headers (see [previews.md](../previews.md)).
- **Locally** (agents and humans): set `PLAYWRIGHT_BASE_URL` to the PR's preview URL and run the same config. Vitest with Miniflare stays the local in-process suite; it is not a second Playwright target. While the codebase is small, `bun run test` also runs in the Git pre-commit hook (see [lint.md](../lint.md#pre-commit-husky--lint-staged)); CI remains the gate. Playwright stays CI-only.
- **Production** is covered by the synthetic check below, not by Playwright.
- A fresh deploy starts with a cold, per-version cache, so cache-hit assertions request each route twice. The 3-preview cap can queue the e2e job.
- The route contract also asserts the Save form's `action` starts with `/saved?/remote=` (see [caching.md](../caching.md#save-on-the-cached-recipe-page-a-remote-form-that-posts-to-saved)).
- **Route contract** (`routes.manifest.ts` + Playwright):
  - Fail on a missing or stale route.
  - Fetch every route both anonymously and with a session cookie.
  - Public/static pages: no `Set-Cookie`, no `Vary: Cookie`, no `<script>` / `modulepreload` (the theme script excepted).
  - Private pages: exactly `private, no-store`.
  - Public bodies are **byte-identical** with and without a session cookie.
- Playwright never asserts on console output except through `page.on("console")` (see [lint.md](../lint.md)).
- Not `vitest-pool-workers` for these checks.

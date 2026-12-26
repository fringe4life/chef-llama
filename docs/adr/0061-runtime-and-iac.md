# Runtime and IaC

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/data.md#runtime-and-iac](../data.md#runtime-and-iac)

## Decision

- Alchemy v2 `Alchemy.Stack` + `Cloudflare.Website.SvelteKit`
  (`cache: { enabled: true }`). No `@sveltejs/adapter-cloudflare` and no
  Wrangler. Local `vite build` uses Alchemy `makeCloudflareAdapter()`.
- Alchemy binds Varlock `__VARLOCK_ENV` as redacted Worker secrets
  ([ADR 0154](./0154-secrets-and-environment-variables.md)).
- Effect v4 runs only at server edges (see [lint.md](../lint.md#effect));
  tagged errors map to 402/503/502.
- Alchemy, like every dependency, is pinned to an **exact version** in
  `package.json` (no `^`, `~` or `*`), picked as the latest v2 when coding
  starts and kept current by the deps review (see
  [ci.md](../ci.md#dependencies)).

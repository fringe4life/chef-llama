# Cache purge route

- Status: Accepted
- Date: 2026-11-22
- Topic: [docs/caching.md#cache-purge-route](../caching.md#cache-purge-route)

## Decision

- **Why a service binding:** Workers Cache belongs to the Worker that filled it. Only code running in the **Site Worker's** default entrypoint can purge it; another Worker can't, and a zone purge (dashboard or API) doesn't touch it. The Site Worker runs `cache.purge({ tags })` (imported from `cloudflare:workers`) when called over a service binding. The cache is shared across every way the Worker is invoked, so a purge run inside a binding request clears what public requests cached.
- **Guard on the purge route** (`POST /__internal/cache-purge` in the Site Worker):
  - It is meant to be reached **only through the service binding** (from account deletion, publish/unpublish, report-hide, and from a cron Worker when one exists for **v2** Popular ingredients). No custom domain, route or `workers.dev` hostname exists for it, and it is not linked or listed anywhere.
  - The Site Worker's public hostname still serves every path, so the route also rejects anything that didn't come through the binding: a WAF condition blocks `/__internal/*` at the zone (binding calls don't pass through the zone; it is folded into the existing W2 block rule so W5 stays spare, see [security.md](../security.md#rate-limiting)), the handler requires a shared secret header (from Infisical, see [security.md](../security.md#secrets-and-environment-variables)), accepts only POST with a JSON list of tags matching the `CacheTag` pattern, and answers anything else with a plain 404. It never sets cache headers (the default-deny hook makes it `private, no-store`).
- Account deletion uses this route for `recipe-{ulid}` tags (and `recent` if that Cook’s publishes were listed).
- **No weekly Popular snapshot cron in v1.** Recent is a live (short-cached) query ([product.md](../product.md#recent)). v2 Popular: [v2.md](../v2.md). No cron ping of `/`. Query strings on `/recent` redirect to the clean URL.

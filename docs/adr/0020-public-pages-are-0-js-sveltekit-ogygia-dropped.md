# Public pages are 0-JS SvelteKit (ogygia dropped)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/caching.md#public-pages-are-0-js-sveltekit-ogygia-dropped](../caching.md#public-pages-are-0-js-sveltekit-ogygia-dropped)

## Decision

- `(static)`: `/about` `/pricing` `/how-to` `/terms` `/privacy`. Prerendered, `csr = false`, 0 `<script>`, 0 `modulepreload`. The only script is the blocking theme script in `app.html` (see [theme.md](../theme.md#light-and-dark)).
- `(site)`: `/` `/recent` `/recipes/[slug=slug]`. Edge SSR, `csr = false`, Workers Cache. **No `/popular` in v1.**
- **`/` and Try me:** static committed list. Keeping `/` in `(site)` with Workers Cache still works; **prerendering `/` again is natural** — Open if Coinnich wants prerender vs edge SSR.
- **Recent** must stay edge SSR (D1 date query). Short TTL keeps new publishes visible without a purge cron (optional purge of tag `recent` on publish is tracked under `doc:caching`).
- Public layouts never import auth, and `getSession` never runs on public routes. The shared `Nav.svelte` has a plain Sign in link.
- Do not add ogygia or `OGYGIA_SECRET`. Measured: the ogygia runtime is about 22 KB brotli, against about 0.5–0.8 KB HTML + about 0.6 KB CSS for a 0-JS page.
- Public bodies are byte-identical with and without a session cookie. Published HTML: [product.md](../product.md#publish-and-privacy).

# Agents and AI crawlers (agent-ready)

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#agents-and-ai-crawlers-agent-ready](../seo.md#agents-and-ai-crawlers-agent-ready)

## Decision

- **v1: `/llms.txt`.** A short, prerendered plain-text map (`(static)` `+server.ts` with `prerender = true`, served as `text/plain` from static assets): the site name, a one-line summary in a `>` blockquote, then link lists for `/about`, `/pricing`, `/how-to`, `/recent` and the sitemap index. Built from a short list in code at prerender time. It lists no individual recipes, so it can't leak `noindex` pages. Low value today (the big search and AI crawlers don't read it), but it costs one static file.
- **v1: content signals come from Cloudflare, not our code.** With Bot Preference Sync on and Training set to Disallow, Cloudflare prepends its managed block to our origin `robots.txt` (the Content Signals Policy, `search=yes, ai-train=no`). Don't write our own `Content-Signal:` line that could disagree with it.
- **v1: agents get the same 0-JS HTML as everyone.** Public pages are small server-rendered HTML with no client JS, so agents that fetch a URL can already read them. No separate agent API.

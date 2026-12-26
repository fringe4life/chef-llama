# robots.txt and AI crawlers

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/seo.md#robotstxt-and-ai-crawlers](../seo.md#robotstxt-and-ai-crawlers)

## Decision

- Origin `robots.txt/+server.ts`:
  - Disallow `/pantry` `/saved` `/sign-in` `/onboarding` `/account`.
  - Disallow the **training** crawlers: `GPTBot`, `Google-Extended`, `CCBot`, `ClaudeBot`, `Applebot-Extended`.
  - **Search** crawlers stay allowed (`Googlebot`, `bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `Applebot`), so search engines and people's chat agents can find the Site.
  - Do not Disallow the user-triggered fetchers `ChatGPT-User` / `Claude-User`. No `Disallow: /` for `*`.
  - One `Sitemap:` line for `/sitemap-index.xml`, and a comment pointing to `/llms.txt`.
- Cloudflare dashboard: AI bot policies Search **Allow**, Agent **Allow**, Training **Disallow**; Bot Preference Sync **on**; AI Crawl Control to enforce training blocks. **Bot Fight Mode off** (on the Free plan it can't be scoped and can challenge search crawlers).

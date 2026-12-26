# Provider

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/auth.md#provider](../auth.md#provider)

## Decision

- **Better Auth 1.7.x** first-party SvelteKit integration: `svelteKitHandler` in hooks, `sveltekitCookies(getRequestEvent)` **last** in `plugins`, Drizzle adapter on **`AUTH_DB`** (D1), `nodejs_compat`.
- Opaque D1 sessions, sliding 7 days, read on the server. Custom `/sign-in` page.
- **Not Clerk** (fees + 60 s JWT). Not WorkOS AuthKit, not DIY Oslo + arctic, not OpenAuth as the session SDK.
- Stay on 1.7.x (1.7.25 is the latest; 1.8 is beta), previews included.
- Better Auth's **built-in rate limiter is disabled** (`rateLimit: { enabled: false }`); limiting comes from the Cloudflare rules in [security.md](../security.md#rate-limiting). `emailOTP.allowedAttempts` stays at 3.

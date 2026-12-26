# Rate limiting

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#rate-limiting](../security.md#rate-limiting)

## Decision

Better Auth's built-in limiter is **off**: `rateLimit: { enabled: false }`. In Better Auth 1.7.25 it defaults to **on in production** (`options.rateLimit?.enabled ?? isProduction`), so this must be set explicitly. All limiting comes from these Cloudflare layers instead:

1. **Workers Rate Limiting binding** (approximate bursts). Period is 10 or 60 s only; counts are per Cloudflare location and eventually consistent, so a client can get roughly N × locations before counts converge. Keys are `HMAC-SHA256(RATE_LIMIT_IP_KEY, ip)`, `HMAC(email)` or `userId`. Never persist raw IPs in limit stores. Do **not** implement Better Auth `customStorage.consume` on the binding (it cannot meet the atomic worldwide contract).
2. **WAF: 5 custom rules (W1–W5) + 1 rate-limit rule (R1), Free plan.** Custom rules see cached hits, so every expression is path- and method-scoped. Free rate-limit expressions may use only Path and Verified Bot (not Method).

   | # | Kind | Expression (draft) | Action |
   |---|---|---|---|
   | W1 | Custom, **first** | `POST` + Stripe webhook path + `ip.src` in Stripe's published webhook IPs | **Skip** remaining custom rules, **all rate-limiting rules**, and the products Browser Integrity Check and Security Level |
   | W2 | Custom | Method not `GET`/`HEAD`/`OPTIONS` on `/`, `/recent`, `/recipes/*`, `/about`, `/pricing`, `/how-to`, `/terms`, `/privacy`. `/recipes/*` is **GET-only** now that Save posts to `/saved` (see [caching.md](../caching.md#save-on-the-cached-recipe-page-a-remote-form-that-posts-to-saved)). **Or** any method on `/__internal/*`: the cache-purge route is reached only over a service binding (account deletion; publish / report-hide; a ranking cron only if/when v2 Popular ingredients ships), which never passes through the zone, so every public request to it is blocked (see [caching.md](../caching.md#cache-purge-route)) | **Block** |
   | W3 | Custom | `POST` to the Generate form-action path with a missing or wrong `Origin` (allowed: `https://chefllama.nz` and `https://pr-*.preview.chefllama.nz`), or a `Content-Type` that is not `application/x-www-form-urlencoded` / `multipart/form-data`. Also `POST` to `/saved` or `/_app/remote/*` with a missing or wrong `Origin` (Origin only: enhanced remote calls use SvelteKit's own binary content type) | **Block** |
   | W4 | Custom | `/api/auth*` or `/sign-in*` and `ip.src.asnum` in a hand-maintained hosting/VPN ASN list (never broad cloud ASNs such as AWS 16509, GCP, Azure) | **Managed Challenge** |
   | W5 | Custom | Spare. Production `workers.dev` is disabled in Alchemy, so W5 stays unused | — |
   | R1 | Rate-limit | Path starts with `/api/auth`; characteristic IP; period 10 s; mitigation 10 s; **20 requests / 10 s / IP** (unverified) | **Block** |

   Do not key W1 on User-Agent (there is no official Stripe webhook UA). Free custom rules cannot use bot score; `cf.threat_score` is always 0, so never write rules on it.
3. **Durable Objects for exact worldwide counts.** The pool DO is the atomic claim for daily free Generate. A per-key **OTP-send DO** (one persisted object per `HMAC(email)`) gives an exact worldwide send cap; the binding stays in front as the 3 / 60 s burst layer. Counters are persisted in DO storage (in-memory buckets fail open on eviction).

- `emailOTP.allowedAttempts` stays at **3**. It is a separate per-code counter and still applies with the limiter off.
- Replacements for the lost Better Auth defaults:

  | Lost default | Replacement | Key | Number |
  |---|---|---|---|
  | 100 / 10 s on any `/api/auth/*` request | Binding + WAF R1 | HMAC(IP) | binding 30 / 10 s (unverified) |
  | Sign-in, sign-up, change-password, change-email: 3 / 10 s | Binding + R1 | HMAC(IP); change-* also `userId` | 3 / 10 s |
  | Email-send paths (OTP send, password reset, verification): 3 / 60 s | Binding on both keys + OTP-send DO | HMAC(IP) and HMAC(email) | 3 / 60 s per key; exact cap in the DO |
  | OTP verify / check / sign-in-email-otp: 3 / 60 s | Binding + `allowedAttempts` | HMAC(IP) and HMAC(email) | 3 / 60 s; 3 tries per code |
  | OAuth callbacks (only had the 100 / 10 s default) | Binding | HMAC(IP) | 20 / 10 s (unverified) |

- Route map (bursts unverified):

  | Route | Layer | Key | Starting point |
  |---|---|---|---|
  | Cache hits on `/`, `/recent`, `/recipes/[slug]` | No Worker runs, so only WAF W2 | — | none |
  | `/`, `/recent` miss | Binding | HMAC(IP) | 60 / 10 s |
  | `/recipes/[slug]` miss, 301, 404 | Binding | HMAC(IP) | 30 / 10 s |
  | `/onboarding` GET/POST | Binding | `userId` | 20 / 10 s |
  | `/pantry` GET | Binding | `userId` | 30 / 10 s |
  | Generate POST, free | Pool DO + binding + WAF W3 | `userId`; HMAC(IP) for burst | 3 / day signed-in; burst 5 / 10 s |
  | Generate POST, paid (Credits) | Binding + Credit DO hold; no daily cap | `userId` | 10 / 10 s |
  | Generate / publish, **new accounts** (stricter) | Binding + DO | `userId` | tighter than paid burst (exact numbers: `doc:security`; moderation approach in [product.md](../product.md#moderation-approach)) |
  | Save / unsave (`POST /saved?/remote=…` without JS, `/_app/remote/…` with JS; the limit runs inside the remote function) | Binding + WAF W3 (Origin) | `userId` | 20 / 10 s |
  | Checkout session create (Jobs Worker) | Binding + Credit DO starter flag | `userId` | 5 / 60 s |
  | Account deletion | Binding | `userId` | 3 / 60 s |
  | Stripe webhook | **No IP rate limit** (retries would fail). Signature verify, idempotent on `event.id`, WAF W1 | — | — |

- **Fail closed** (429 or 503, no-store) for Generate claims, `/api/auth/*`, checkout and account deletion when the binding or a DO is unavailable. Treat a thrown `limit()` as unavailable.
- 429 responses carry `Retry-After` and `Cache-Control: private, no-store`. Never `publicCache` a 429/401/403.
- Workers Cache hits do not run the Worker, so the binding and DOs never see them (they are still billed as requests).

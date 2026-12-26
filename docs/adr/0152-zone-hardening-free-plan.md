# Zone hardening (Free plan)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/security.md#zone-hardening-free-plan](../security.md#zone-hardening-free-plan)

## Decision

- Production on a proxied **Custom Domain `chefllama.nz`** (zone on Coinnich's main Cloudflare account); production `workers_dev = false`.
- DNSSEC on (DS record at the registrar unless Cloudflare Registrar). Optional CAA records.
- Always Use HTTPS on. HSTS only after HTTPS is proven, short max-age first, no `includeSubDomains`/preload until every subdomain is HTTPS. Minimum TLS 1.2.
- Browser Integrity Check on for the zone (W1 skips it for the webhook). Under Attack Mode off except as a last-resort incident toggle.
- SPF, DKIM and DMARC on the OTP From domain. Never a null MX on a domain used as From. Never flatten or proxy DKIM CNAMEs.
- Zone Cache Rules and Smart Tiered Cache do not apply to Workers Cache; cacheability stays in the Worker.
- Turnstile pre-clearance is optional and never replaces siteverify.
- Rejected: Better Auth `storage: "memory"` / `"database"` / KV / Redis, Better Auth `customStorage` on the binding or a DO, a Pro zone (US$25/mo), an account-wide IP Access Allow for Stripe.

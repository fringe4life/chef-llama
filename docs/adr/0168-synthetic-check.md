# Synthetic check

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/tests.md#synthetic-check](../tests.md#synthetic-check)

## Decision

- **Synthetic check** `scripts/synthetic-check.mjs`: runs in CI in v1, post-deploy + scheduled in v1.1. The **synthetic-check cookie** (a dedicated test account's real session cookie, Infisical secret `SYNTHETIC_CHECK_COOKIE`) comes from Infisical.
- **v1.1 schedule: GitHub Actions (decided).** Run the synthetic check from **GitHub Actions** (`.github/workflows/synthetic-check.yml`), not from a Cloudflare Cron Trigger.
  - **Why GitHub Actions:**
    - It is an **outside-in** check. It hits `https://chefllama.nz` through public DNS, the Custom Domain and Workers Cache the way a visitor does.
    - It doesn't depend on the Worker it's checking. A cron inside the same Worker or account fails along with it.
    - The synthetic-check cookie stays in Infisical (CI already uses Infisical OIDC) rather than becoming a prod Worker secret.
    - Failures show up as red Actions runs with GitHub's notifications.
  - **Why not a Cron Trigger:** no strong reason for one. Its advantage is punctual timing, and this check isn't time-critical.
  - **Shape:**
    - `on: schedule` at an off-the-hour minute (e.g. `cron: "17 */6 * * *"`), plus `workflow_dispatch`.
    - It also runs as the last job of the production deploy workflow (post-deploy, which is event-driven and doesn't depend on the schedule).
    - It uses `node scripts/synthetic-check.mjs https://chefllama.nz` with `SYNTHETIC_CHECK_COOKIE` from Infisical.
  - **GitHub schedule caveats** (source: [GitHub Docs: Events that trigger workflows → `schedule`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) (fetched 16 Nov 2026; page shows no date)):
    - Runs "can be delayed during periods of high loads … High load times include the start of every hour", and "some queued jobs may be dropped".
    - Runs only from the default branch.
    - "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days". chef-llama is public (it clones anonymously).
  - **Mitigation:**
    - Use an off-the-hour minute, and treat the schedule as best-effort. The post-deploy run is the guaranteed one.
    - Use `workflow_dispatch` for manual runs.
    - Add a monthly check that the workflow is still enabled and has a recent run, as part of the deps-ledger pass. Re-enable with `gh workflow enable synthetic-check.yml`.
- bundlewatch: public pages 0 JS, `/pantry` about 43 KB brotli.

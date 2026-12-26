# AI chef site — project context

Owner: Coinnich c. GitHub: `fringe4life/chef-llama`.

Settled decisions live in ADRs under [adr/](./adr/README.md), indexed in [DECISIONS.md](./DECISIONS.md). This file is a briefing, not a second source.

## Product

Users enter a list of ingredients (later: photo → ingredient list). A non-frontier agent proposes recipes that fit those ingredients. Later: chat-to-recipe via a WebMCP polyfill.

Job, Diet, Recent, Try me: [product.md](./product.md). Vocabulary: [GLOSSARY.md](./GLOSSARY.md).

## Stack pointers

- Runtime / IaC: [data.md](./data.md#runtime-and-iac)
- Cook model and prompt: [ai.md](./ai.md)
- Data, DOs, Vectorize: [data.md](./data.md)
- Cache and 0-JS public pages: [caching.md](./caching.md)
- Auth: [auth.md](./auth.md)
- Payments: [payments.md](./payments.md)
- Theme: [theme.md](./theme.md)
- Lint: [lint.md](./lint.md)
- Design contract: [design.md](./design.md)
- v2 parks: [v2.md](./v2.md)

## Out of scope until later

Photo → ingredients, WebMCP chat, production payments scale. See [v2.md](./v2.md).

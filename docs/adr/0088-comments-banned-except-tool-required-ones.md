# Comments banned except tool-required ones

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/lint.md#comments-banned-except-tool-required-ones](../lint.md#comments-banned-except-tool-required-ones)

## Decision

- `@eslint-community/eslint-comments` `require-description` + `no-unused-disable` + `disable-enable-pair`, plus custom `chef/no-unapproved-comments`. The custom rule also catches HTML comments in `.svelte`; `eslint-plugin-no-comments` misses them.
- Allowed: eslint directives **with a description**, `@ts-expect-error` with a description (`@ts-ignore`/`@ts-nocheck` banned), `svelte-ignore`, license headers, and skill-required prefixes (empty for now). JSDoc is off by default.

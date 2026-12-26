# Commit identity and Husky hooks

- Status: Accepted
- Date: 2026-12-26
- Topic: [docs/ci.md#commit-identity](../ci.md#commit-identity)
- Issue pointers: #128

## Decision

- Author **and** committer: `fringe4life <9681404+fringe4life@users.noreply.github.com>`.
- Exactly one trailer, including squash and merge commits:
  `Co-authored-by: Coinnich <chefllamanz@gmail.com>`.
- Never put a personal Proton Mail address in a commit, trailer, the repo,
  or committed config. Husky `commit-msg` rejects Proton Mail domains
  (`proton.me`, `protonmail.com`, `protonmail.ch`, `pm.me`) and the
  `protonmail` token that `checks/identity` already matches. Error text
  never prints a personal address.
- Local enforcement: [`.husky/prepare-commit-msg`](../../.husky/prepare-commit-msg)
  appends the trailer once (no duplication; strips extra Cursor
  `Co-authored-by` lines; skips an empty template so Git can abort) and
  [`.husky/commit-msg`](../../.husky/commit-msg) verifies identity and the
  trailer. `package.json` `"prepare": "husky"` installs them.
- CI backup: `checks/identity` on the PR
  ([ADR 0035](./0035-required-checks-today.md)). Hooks can be skipped;
  they do not replace that check.
- Front-door reminder: [CONTRIBUTING.md](../../CONTRIBUTING.md#commit-identity-and-trailers).

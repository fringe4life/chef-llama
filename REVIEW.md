# REVIEW.md

Guidance for Qodo's review agents only. Coding agents read `AGENTS.md` and
`CONTRIBUTING.md`.

This repo is working toward a ~90% autonomous agent merge rate. Deterministic
checks (`chef-llama-checks/identity`, `chef-llama-checks/docs`, SonarCloud) and
Kody-stored skills own identity, docs, and host-specific workflow. Qodo has no
Kody MCP, so do not invent those instructions from this file.

## Out of scope

Do not raise findings about:

- files under `.kombai/canvas/archive/**` (archived exploratory design canvases);
- settled choices already documented in `docs/` (`## Decided` sections and
  [`docs/DECISIONS.md`](./docs/DECISIONS.md)). Do not restate or relitigate them
  unless the diff has an actual bug or a genuinely new angle (a new risk, a
  contradiction, or a missing gate);
- documented `Open` WIP UX items in those topic files, unless the diff brings
  that same kind of new angle;
- commit identity, author/committer, or Co-authored-by trailers —
  `chef-llama-checks/identity` owns those checks.

## In scope

What other gates may miss:

- broken links and broken docs/CI gates;
- security and secret leaks (not identity trailers);
- logic or test bugs;
- regressions against settled contracts in `docs/` (a change that contradicts a
  `## Decided` section without editing that section).

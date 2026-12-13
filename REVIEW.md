# REVIEW.md

Guidance for Qodo's review agents only. Coding agents read `AGENTS.md` and
`CONTRIBUTING.md`.

## Out of scope

Do not raise findings about:

- files under `.kombai/canvas/archive/**` (archived exploratory design canvases);
- settled choices already documented in `docs/` (`## Decided` sections and
  [`docs/DECISIONS.md`](./docs/DECISIONS.md)), including restating or relitigating them;
- documented `Open` WIP UX items in those topic files, unless the diff brings a
  genuinely new angle (a new risk, a contradiction, or a missing gate).

## In scope

What other gates may miss:

- broken links and broken docs/CI gates;
- security and secret leaks, including personal emails in commits, trailers,
  repo files, or committed config;
- logic or test bugs;
- regressions against settled contracts in `docs/` (a change that contradicts a
  `## Decided` section without editing that section).

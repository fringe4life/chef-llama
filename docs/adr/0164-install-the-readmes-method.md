# Install (the README's method)

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/skills.md#install-the-readmes-method](../skills.md#install-the-readmes-method)

## Decision

- The README's install for Cursor ("any other agent, or editable files") is the `skills` CLI, which copies editable files into the project:
  ```bash
  npx skills@latest add mattpocock/skills@5863806dd4e15c63174bee4e7515a4256792ecfa -a cursor \
    --skill setup-matt-pocock-skills --skill grilling --skill grill-with-docs \
    --skill domain-modeling --skill writing-for-agents --skill research \
    --skill codebase-design --skill improve-codebase-architecture --skill tdd --skill retro
  ```
  For Cursor the CLI installs to `.agents/skills/<name>` and records each skill with a content hash in `skills-lock.json`. Commit both.
- Pin to a commit (as above), in line with exact versions everywhere (see [ci.md](../ci.md#dependencies)). Update deliberately: `npx skills@latest update`, review the diff, commit. The monthly deps review checks for upstream changes (see [factory.md](../factory.md)).
- Use the CLI only, not also a plugin; the README warns that installing both gives every skill twice.
- Then run **`/setup-matt-pocock-skills` once**. It asks for the issue tracker, triage labels and where docs live. Answers for this repo:
  - issue tracker: GitHub `fringe4life/chef-llama` (tasks only);
  - docs: **ADRs in `docs/adr/`**, topic files in `docs/`, plus `docs/GLOSSARY.md`. Two of these skills (`grill-with-docs`, `domain-modeling`) write numbered architecture decision records by default; in this repo they write or update the matching ADR, and the topic file links to it.

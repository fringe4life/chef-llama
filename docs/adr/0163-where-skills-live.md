# Where skills live

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/skills.md#where-skills-live](../skills.md#where-skills-live)

## Decision

- Skills are committed to the repo in **`.agents/skills/`**. Cursor loads project skills from `.agents/skills/` and `.cursor/skills/`. It does **not** copy `~/.agents/skills/` (or unsynced `~/.cursor/skills/`) to Cloud Agents, so anything an agent on a cloud or self-hosted worker needs must be in the repo.
- Not in a Project Agent Store or a team marketplace.

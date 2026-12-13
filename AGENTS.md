# Agent rules — Chef Llama

Nothing merges, is paid for, or is emailed without Coinnich's explicit yes.
Setup, identity and PR flow: [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Docs map

| Concern | Doc | Read it when |
| --- | --- | --- |
| Setup, commands, identity, PR flow | [`CONTRIBUTING.md`](./CONTRIBUTING.md) | installing, committing, opening a PR |
| Settled-decision index | [`docs/DECISIONS.md`](./docs/DECISIONS.md) | looking up a locked choice |
| Ads (exploration) | [`docs/ads.md`](./docs/ads.md) | ads research; not product policy |
| AI / Granite | [`docs/ai.md`](./docs/ai.md) | model, prompt, recipe JSON |
| Auth | [`docs/auth.md`](./docs/auth.md) | Better Auth, sessions, mail |
| Caching | [`docs/caching.md`](./docs/caching.md) | Workers Cache, `publicCache` |
| Chart | [`docs/chart.md`](./docs/chart.md) | nutrition rail |
| CI | [`docs/ci.md`](./docs/ci.md) | jobs, runners, exact versions |
| Cursor hooks | [`docs/cursor-hooks.md`](./docs/cursor-hooks.md) | `.cursor/hooks.json` |
| Data and brands | [`docs/data.md`](./docs/data.md) | IDs, D1, Diet DO, pantry seed |
| Software factory | [`docs/factory.md`](./docs/factory.md) | Automations, friction, retro |
| Folders | [`docs/folder-organisation.md`](./docs/folder-organisation.md) | tree, features vs shared |
| Glossary | [`docs/GLOSSARY.md`](./docs/GLOSSARY.md) | terms |
| Icons | [`docs/icons.md`](./docs/icons.md) | cooking-method marks |
| Lint and hooks | [`docs/lint.md`](./docs/lint.md) | ESLint, husky, this docs gate |
| Ops | [`docs/ops.md`](./docs/ops.md) | domain, Infisical, logging |
| Payments | [`docs/payments.md`](./docs/payments.md) | Stripe, credits |
| Previews | [`docs/previews.md`](./docs/previews.md) | Alchemy `pr-{n}` stages |
| Product | [`docs/product.md`](./docs/product.md) | routes, Diet, Generate |
| Security | [`docs/security.md`](./docs/security.md) | secrets, rate limits |
| SEO | [`docs/seo.md`](./docs/seo.md) | canonicals, sitemap, robots |
| Skills (in-repo) | [`docs/skills.md`](./docs/skills.md) | Matt Pocock skills, no ADRs |
| Tests | [`docs/tests.md`](./docs/tests.md) | Vitest, Playwright |
| Theme | [`docs/theme.md`](./docs/theme.md) | tokens, type, native overlays |
| v2 parking | [`docs/v2.md`](./docs/v2.md) | after v1 |
| Qodo review | [`REVIEW.md`](./REVIEW.md) | review-agent scope |

Each topic file has Decided and Open. Issues are short tasks that link to a topic;
they never carry decisions. Grill-round comments are context only.

## Agent skills map

Kody-stored skills (private `@fringe4life` packages; never publish to the community).
Load with Kody `search({ entity })`. Host rules: [`.kombai/rules/kody-skills.md`](./.kombai/rules/kody-skills.md).

| Skill | Entity | Load when |
| --- | --- | --- |
| feature | `package:@fringe4life/chef-llama#skills/feature/SKILL.md` | any feature, `src/features` |
| coordination | `package:@fringe4life/chef-llama#skills/coordination/SKILL.md` | PRs, identity, who does what |
| brands | `package:@fringe4life/chef-llama#skills/brands/SKILL.md` | `RecipeId` / `UserId` / `DietId` / `RecipeSlug` |
| design-briefs | `package:@fringe4life/chef-llama#skills/design-briefs/SKILL.md` | queued design critiques |
| see-pr-through | `package:see-pr-through#skills/see-pr-through/SKILL.md` | driving a PR through CI |

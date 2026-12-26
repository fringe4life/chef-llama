# Kombai pass — design brief (GO: one `/` + sticker)

**Token-cheap loop (round 19 accepted).** Coinnich **GO** 28 Oct 2026. Electron **2.0.160**. Design mode **only** landing `/` + token sticker. Variants/Passes **1**. **Do not** Code-design every route.

**Working draft (not locked, not Code):** the canvases in `.kombai/canvas/` — `index`, `landing`, `account`, `chart`, `type`, and `brand` for the mark; `index.canvas` lists what each holds. The `designs/` HTML mocks are gone; do not cite them. Improve in place. **No Code design, no extra routes** until Coinnich accepts. Fonts: three system families, no webfonts (see [theme.md](./theme.md#fonts)).

0. Repo CSS: shadcn **names** as `--` vars, `light-dark()` only, full oklch colours (see [theme.md](./theme.md)). Iterate the existing canvas nodes (`.kombai/canvas/`) with **no** Kombai.
1. Kombai **Design mode**, **one** `/` + token sticker. Settings: Variants **1**, Passes **1**. Attach a Chef Llama `.ds` from that CSS / `design.md`. **Edit Designs** by hand (no prompt). No **Code design**.
2. Coinnich accepts landing + tokens.
3. Next canvas screen (pantry or recipe), same `.ds`.
4. Then Code design / Kit implement.

Skip Paper MCP during exploration (**100 calls/week**). Do not Figma MCP. Do not Plan → Approve and Code of the whole app.

**Working draft, not Code.** Kit later against StyleX `--` tokens, native Dialog/Popover (no anchor positioning), **0-JS public pages** per [product.md](./product.md) and [caching.md](./caching.md). Wordmark **Chef Llama**. The cook is **Llama**.

## Closed

- Tokens and scheme: [theme.md](./theme.md).
- 0-JS public pages: [caching.md](./caching.md). No Guest Generate ([auth.md](./auth.md#gate)).
- Credits and Checkout: [payments.md](./payments.md).

## Screens this pass must cover (several have no URL yet)

| Surface | URL today | Design as |
|---|---|---|
| Site landing | `/` | Brochure + **Try me** ([product.md](./product.md#try-me)). SSR HTML. Tap → `/pantry?i=`. |
| **Recent** | `/recent` | [product.md](./product.md#recent). Privacy: [product.md](./product.md#publish-and-privacy). |
| Terms / privacy | `/terms` `/privacy` | Long legal. Minimal chrome. |
| Pantry | `/pantry` | Chips (≥3 non-staple), Diet switcher + this-run toggles (flags / servings / time / kcal / skill / method / devices; avoid list always wins), generate, credits pill. Pending **stays here** (a draft placeholder exists in `pantry.canvas`; the final loading design is still to come), then goto recipe. No extra routes. No Code. |
| Recipe | `/recipes/[slug]` | Method, `kcal` + `kcal_over`, swaps if `kind: "swap"` (avoid-list or flag conflict; highlighted), which Diet it was cooked for, save. Servings scaling is v2. Narrow = same route as sheet. |
| Saved | `/saved` | List. Empty state. |
| **Onboarding** | `/onboarding` route | First-run Diet #1, devices owned (time / feasibility), staples customise, explain free-tier → Recent publish. Replaces blocking Diet dialog. |
| **Diet** | switcher on `/pantry` (+ edit UI) | Fields and multi-Diet: [product.md](./product.md#diet). Not `/kitchen`. |
| **Sign-in** | `/sign-in` | Google + email OTP only. Last-used badge. Chef Llama chrome around Better Auth. Passkeys later. |
| **Exhausted / topup** | dialog then Checkout | Pack SKUs **NZD $8 / $16 / $32** → 20 / 50 / 120 Credits. No card fields. Return to `/pantry`. |
| **404** | `+error.svelte` | Site vs `(app)` chrome. Try me hole uses boundary, not this. |
| **Try me** | `/` | [product.md](./product.md#try-me). No `/popular` in v1 ([v2.md](./v2.md)). |
| Account | popover | Theme radios, credits, sign out. |

Photo and chat: **slots only**, disabled.

## Visual

Parchment / olive / paprika / cast iron (palette still open: four on [`landing.canvas`](../.kombai/canvas/landing.canvas), no colour value in any doc — [theme.md § Colour tokens](./theme.md#colour-tokens-shadcn-style-semantic-names)). Light = kitchen daylight. Dark = closed cupboard. Display **serif** on wordmark + recipe titles; **sans** on chrome. **System font stack only** (`--font-display` / `--font-sans` / `--font-mono` in [theme.md § Fonts](./theme.md#fonts)). No Fontsource pass. Never Google Fonts CSS. Hairline borders, tape-label chips. No gradient mesh, no glow orbs, no 3D food.

## Motion

Tokens, durations, reduced-motion, and register: [theme.md](./theme.md#motion). No JS animation libraries. Chip add / Enter: no animation (high frequency).

Generate pending: cupboard → Recipe-card SVG on `/pantry` (not a URL). **Draft:** not drawn yet — metallic hover chef-bot + wrapping visor + smile; head = the brand mark (`.kombai/canvas/brand.canvas`). CSS `@keyframes` in the SVG, not JS. No SSE copy v1. No Code now.

## Theme toggle (inline script in `app.html`)

Radios `#scheme-system` `#scheme-light` `#scheme-dark`. The mechanism — blocking inline script, `localStorage` choice, `data-colorscheme` on `<body>`, **no cookies** — is [theme.md § Light and dark](./theme.md#light-and-dark) and is not restated here. Do not put radios inside the chip list.

## Copy / stress ([break-ui](https://github.com/emilkowalski/skills/tree/main/skills/break-ui))

Long avoid-list string, one-letter names, 12 chips, 0 Credits, `kcal_over: true`, `need` of 2 Staples, Try me uncommon tier (e.g. whitebait / pāua), 404 from a shared recipe URL.

## Out of scope this pass

App implementation, pantry/recipe/saved/sign-in canvases, Code design, payments Dashboard, OAuth production clients. Paper MCP while exploring.

# AI chef site — design system

Product, repo and token-set name: **Chef Llama**. **Larder** was the pre-rename repo and the old working name; nothing user-facing uses it.

This file is the v1 design contract: toolchain, IA, native UI. **Working draft (not locked, not Code):** the 28 Oct 2026 Kombai `/` + sticker round, improved in place on the canvases in [`.kombai/canvas/`](../.kombai/canvas/) — `index`, `landing`, `account`, `chart`, `type`. The `docs/designs/` HTML mocks and `design-mock.html` no longer exist; do not cite them. No Figma.

## Recommended toolchain

**Do most of the work in the repo.** Treat HTML/CSS (this mock, then Svelte) as the source of truth. Use canvases only to explore a screen, then copy structure into the app.

| Role | Tool | Cost that matters | Where it runs |
| --- | --- | --- | --- |
| Generate / iterate UI for implementers | **Kombai** (IDE extension + Design mode; later Code mode) | Free: 150 credits on signup, then 50/day up to **300/month**. Pro $20/mo. | Local IDE + Kombai account |
| HTML/CSS canvas + agent read/write | **Paper Desktop** + local MCP (`paper mcp`) | Free: **100 MCP tool calls / week**. Pro $20/editor/mo → 1M/week. Image gen limited on free. | Local desktop; still **metered by Paper’s cloud** |
| Fallback HTML/CSS canvas | **Pencil** (`pen.dev`, `@pencil.dev/cli`) | Free plan with **unlimited MCP while designing**; 5 agent-days/mo and 25 image/SVG gens. HTML+CSS export. `.pen` files can live in git. | Local app / CLI / Cursor extension |
| Tokens + components | Named CSS tokens via `light-dark()` consumed by StyleX `defineVars` | Free | Repo |
| Do not use | Figma MCP | Burns Cursor/Figma quota; Paper itself says Figma MCP is lossy | — |

### Practical pipeline (v1)

1. **Lock the tokens** in CSS, per [theme.md](./theme.md#tokens-are-the-theme). Kombai and Paper must reuse these names, not invent a purple system.
2. **Explore a screen in Kombai Design mode** (or Pencil). Export / copy HTML+CSS. Do not ask Kombai to invent a new palette.
3. **Optional Paper pass** only for a token sticker sheet or one selected frame (`get_computed_styles` / `get_jsx`). Budget ~5–15 MCP calls per screen. Stop before the weekly 100 is gone.
4. **Implement in SvelteKit** against native `<dialog>` and Popover API (no CSS anchor positioning; see [theme.md](./theme.md#native-overlays)). StyleX `stylex.attrs` for component styles; CSS variables for theme.
5. **Verify** in the browser (light, dark, empty pantry, one recipe, saved list).

Kombai is the UI-generation engine. Paper is optional. The **working draft** is the canvas nodes in [`.kombai/canvas/`](../.kombai/canvas/). Do not Code-design until Coinnich accepts.

---

## Paper.design: npm, MCP, local vs quota

### What is official

Paper does **not** publish an official npm MCP server. The MCP comes from **Paper Desktop**.

- Download: [paper.design](https://paper.design) → Desktop app (browser app has **no** MCP).
- Opening Desktop installs the **Paper CLI**. Copy the path from the in-app MCP panel.
- Canonical local server: `paper mcp` (stdio).
- Legacy HTTP (still works while a file is open): `http://127.0.0.1:29979/mcp`.
- Cursor: Marketplace plugin **or** `/add-plugin paper-desktop`. Docs: [paper.design/docs/mcp](https://paper.design/docs/mcp).
- Claude Code plugin: `claude plugin marketplace add paper-design/agent-plugins && claude plugin install paper-desktop@paper`.

Older remote URL `https://mcp.paper.design/sse` appears in third-party notes. **Do not use it.** Use Desktop + local stdio so you are not also burning a hosted MCP hop. Hosted vs local does **not** waive Paper’s weekly call cap.

### Local MCP does not waive Paper’s 100/week

Yes: Kombai or this agent can talk to Paper **locally** (stdio `paper mcp` or localhost HTTP). That avoids **Cursor’s Figma/cloud MCP quota**.

No: it does **not** give unlimited Paper tools. Paper meters MCP `tools/call` against the signed-in plan (community + [pricing](https://paper.design/pricing): **100/week free**, **1M/week Pro**). Reads count (`get_screenshot`, `get_jsx`, `get_computed_styles`, …). Users report burning the free cap in minutes. Desktop docs even mention “after upgrading, MCP limits aren’t reset” as a known bug — quota is product-side, not “Cursor cloud only.”

Do not use quota-bypass proxies. Treat 100/week as real.

### Exact package names

| Package | Official? | Use |
| --- | --- | --- |
| Paper Desktop CLI (`/path/to/paper mcp`) | **Yes** | Local MCP. Not on npm. |
| Cursor plugin `paper-desktop` | **Yes** | `/add-plugin paper-desktop` |
| Claude plugin `paper-desktop@paper` | **Yes** | Claude Code |
| `npx paper-mcp@latest` ([CuteMoment/Paper-Design-MCP](https://github.com/CuteMoment/Paper-Design-MCP)) | Community | stdio bridge to `127.0.0.1:29979/mcp` if a client cannot speak HTTP |
| `@try-works/pi-paper-design` | Community | Pi agent only |
| `paper-mono` / `npx paper-mono` | Unrelated CLI | Design-to-code specialist; **not** Paper’s MCP |
| `@pencil.dev/cli` | Pencil | Fallback canvas (`npm i -g @pencil.dev/cli`) |

### Coinnich setup (credentials this agent does not have)

**Kombai**

1. Create a free account at [kombai.com](https://kombai.com/pricing/).
2. In Cursor: install **Kombai - The AI Agent Built for Frontend** (marketplace / Open VSX). Cursor ≥ 0.44.
3. Sign in from the Kombai sidebar.
4. Optional desktop app: Settings → **Kombai MCP Server** → enable **Cursor**. That writes `~/.cursor/mcp.json` and installs skills such as `/design-with-kombai`, `/code-kombai-design`. Desktop must be running to start chats from Cursor.
5. To let **Kombai** drive Paper: the Cursor **paper-desktop** plugin does **not** appear inside Kombai. Point Kombai at the Desktop CLI instead. On this machine that file is `~/.kombai/mcp.json` (Kombai Desktop; restart Kombai after edits). Per-repo `.kombai/mcp.json` is the same shape. Do **not** expect the Cursor plugin to be shareable.

```json
{
  "mcpServers": {
    "paper": {
      "command": "/home/cc/.paper/bin/paper",
      "args": ["mcp"]
    }
  }
}
```

If `~/.paper/bin/paper` is missing, open Paper Desktop once (it installs the CLI). There is no official `npx paper mcp`. Do not use `https://mcp.paper.design/sse`.

Every Paper tool Kombai calls still spends the 100/week. Prefer handing Kombai this mock + token CSS instead of a live Paper session.

**Paper (Fedora, this machine — 2026-10-21)**

**RPM vs Kombai:** `kombai-2.0.153-1.x86_64` is installed. `paper-desktop-0.5.16` from `~/Downloads/paper-desktop-0.5.16x86_64.rpm` is **not**. `sudo rpm -i` fails because six `/usr/lib/.build-id/...` Electron debug symlinks collide with Kombai. Do **not** uninstall Kombai. Do **not** `rpm -i --replacefiles`.

Safe RPM (needs your sudo password; this agent could not):

```bash
sudo rpm -i --excludepath /usr/lib/.build-id ~/Downloads/paper-desktop-0.5.16x86_64.rpm
rpm -q paper-desktop kombai
# expect: paper-desktop-0.5.16-… and kombai-2.0.153-1.x86_64
```

`--test` of that excludepath was not run as root either (`sudo` asked for a password; user `rpm` cannot take the rpmdb lock). After a successful RPM install, switch the URL handler to the system desktop and drop the AppImage one:

```bash
xdg-mime default paper-desktop.desktop x-scheme-handler/paper
xdg-mime default paper-desktop.desktop x-scheme-handler/paper-dev
rm -f ~/.local/share/applications/paper-appimage.desktop
update-desktop-database ~/.local/share/applications
```

**Coexistence path in use now:** keep Kombai RPM + Paper **AppImage** at `~/Applications/paper.AppImage` (restored from Trash; login session was anonymous / not signed in). Handler file: `~/.local/share/applications/paper-appimage.desktop` (`Exec=…/paper.AppImage %U`, `MimeType=x-scheme-handler/paper;x-scheme-handler/paper-dev;`). Official RPM desktop uses the same schemes.

**Linux OAuth bounce:** Brave/xdg has no `paper://` handler unless a `.desktop` registers it. AppImage does not install `/usr/share/applications/paper-desktop.desktop`. Browser stays on the callback URL.

1. Keep Paper Desktop running (AppImage).
2. Sign in; if the browser does not bounce back, copy the address bar (`paper://…` or `paper-dev://…`).
3. Paste it into a terminal: `xdg-open 'paper://…'` or `/home/cc/Applications/paper.AppImage 'paper://…'`.
4. If `xdg-open` says no handler: `update-desktop-database ~/.local/share/applications` then `xdg-mime default paper-appimage.desktop x-scheme-handler/paper` (and `paper-dev`). Restart Brave.
5. Last resort: extract without installing — `cd /tmp && /home/cc/Applications/paper.AppImage --appimage-extract` then run `squashfs-root/paper-desktop %U` (same `--no-sandbox` fallback as the RPM desktop if user namespaces fail).

Do not install third-party login proxies. CLI `paper mcp` (stdio) is already on disk; Cursor plugin uses it. Kombai needs the snippet above, not the plugin.

**Paper usage (once signed in)**

1. Open a `.paper` file (MCP needs an open file for reads/writes).
2. MCP panel → Add to Cursor, or `/add-plugin paper-desktop`.
3. Confirm Paper in Cursor Settings → Tools & MCP.
4. Spend quota on a **token sticker** and **one** pantry frame. Export HTML/CSS. Close the session.

**If Paper MCP is too weak (it is, on free):** use **Pencil** next. Official npm: `@pencil.dev/cli`. MCP is local, git-friendly `.pen`, HTML+CSS export, unlimited MCP while designing on the free plan. Then keep Kombai as the implementer. Penpot is a more distant OSS option (tokens, MCP) but slower for HTML-native agent loops.

---

## Tokens

All tokens — colour, radius, type, spacing, dividers and the light/dark switch — are [theme.md](./theme.md#tokens-are-the-theme), including the two chart marks ([§ Chart marks](./theme.md#chart-marks)) and the four [divider variants](./theme.md#dividers). That file owns the names, the roles, where values live and how the scheme is chosen; this file carries no token inventory, no values, and no theme override.

StyleX-on-Svelte is **viable**, not a poor fit: official SvelteKit install (`@stylexjs/unplugin`) and `stylex.attrs` (class, not `className`), per [theme.md § StyleX dev runtime](./theme.md#stylex-dev-runtime).

One design consequence worth keeping: neither the vegetarian tag nor the time / heat group has a colour token of its own — the tag takes the accent ink mix (`--accent` 62% with `--foreground`) because saffron at 12 px does not hold on the card, and heat is plain figures under a hairline divider.

---

## Native browser components

Prefer these over shadcn JS overlays. Style with the theme's named variables ([theme.md](./theme.md)).

| Primitive | Where | Behavior |
| --- | --- | --- |
| **Popover API** (plain top-layer placement; no CSS anchor) | Ingredient **chip menu** | Edit spelling, remove. The chip body is not the trigger: it toggles `uncooked` ↔ `cooked` in one tap (`aria-pressed`), and the × beside it always removes. Esc / light-dismiss. |
| Same | Recipe card **⋯** | Save, copy link, not interested. |
| Same | **Account** control | Menu: theme, credits, sign out. Top-end of header. |
| Same or compact control | **Diet switcher** on `/pantry` | Sets the active Diet before Generate (v1 multi-Diet). Not a separate `/diet` route. |
| **Route** | **`/onboarding`** first-run (Diet #1, devices owned, staples customise, publish defaults). Not a blocking dialog. | Signed-in `(app)` page. |
| **`<dialog>`** | Later add / rename / edit / delete Diets ([product.md](./product.md#diet)). Also **credits exhausted**, **sign-in required**, and **unsaved leave** on a long detail edit. Skip empty-filter Generate confirm. | `showModal()`, `::backdrop` uses `--foreground` at 40% opacity. Delete-active falls back to another Diet. |
| **`<dialog>`** (non-modal, optional) | Recipe detail on small screens as a sheet | If Popover overlay is enough, skip. Prefer a route on desktop, `dialog` sheet on narrow. |
| **Invokers** (`commandfor` / `popovertarget`) | All of the above | No extra click JS when the browser supports it; small Svelte fallback. |

Do not polyfill custom dropdowns. Focus: `outline: 2px solid var(--ring); outline-offset: 2px`.

---

## Numeric controls

Servings and kcal are **ranges, not steppers or number inputs**: the value is exploratory and the shape of the scale carries information a text box cannot. Specimen: `onboarding.canvas#var_diet3` (`Diet — unchanged, three-step bar`) and `#var_diet375` (`Diet phone`) — the rails in place at both widths; the surface is the Diet step. Numbers: [product.md § Diet](./product.md#diet).

The three arrangements that were drawn, and the handle study, are one board: `onboarding.canvas#var_88b5b2f45777` (`Numeric — three arrangements`), consolidated on 13 Dec 2026 from the four separate boards. T1's shared band and T1c's handle ship; T2's printed zones ship as the 600/850 bands and its derived total as the plate in the Diet close; T3's notches and focus ladder are dropped.

- **One native `<input type="range">`, restyled.** No custom slider and no JS drag handling: `appearance: none`, with the thumb drawn on `::-webkit-slider-thumb` and `::-moz-range-thumb`. Keyboard stepping and the browser's own click-to-seek on the track come for free.
- **No typed entry and no stepper.** The value is a live `<output>` at `--text-2xl` in `mono`, `--leading-solid`, `tabular-nums`, above the track; the caps label sits on the row above it.
- **Track: a 68px band around a 6px rule.** The band is the touch target, the rule is the line the value travels along. Tick marks sit under the rule and the band's prose labels (`Light` / `Standard` / `Hearty`) under those, at `--text-2xs` `mono`. A 14px `--pad` keeps the first and last marks on the fill's travel rather than under the thumb's overshoot.
- **Handle: 22 × 56 brass, radius 3, gradient only** — no image, no icon file. A five-stop `linear-gradient(90deg)` mirrored about the centre line (cream at both edges, deep brass at the waist), a 1px cream `inset` cap on the top face and a 1px shadow cap on the bottom, a 2px cast at 14%, and a 1px ring at 8% so the edge holds against the fill. It is the tallest of the shapes explored because a finger has to land on it: 56px inside the 68px band, where a 14px strip and a 32px bead did not.
- **States are CSS, never classes.** `:hover` lifts the handle 1px; `:active` sinks it 1px and grows it 4% taller while `:has(.rng:active)` puts a 3px `--primary` halo at 22% on the rail; `:focus-visible` draws `0 0 0 2px var(--ring)` with a 2px `--background` offset on both rail and handle. Press takes `--ease-squish`.
- **The fill pours, it does not snap.** The filled portion is one absolutely positioned element masked at `--p`, a registered `<percentage>` (`@property`), which is what makes a gradient mask transitionable. `--p` runs 0 → value on first paint behind a still handle (`@starting-style`, `--duration-base`), and 40ms `linear` while dragging so the tip trails the handle. The pour is a one-shot fill reaching its value, so it takes **`--ease-arrive`**; a tap that moves the handle to a new station is a value travelling between two positions, so that takes **`--ease-glide`**. The 40ms is a **lag constant, not a duration token** — the ladder's smallest step stays `--duration-tick` 100ms. All of it collapses under `prefers-reduced-motion: reduce`.
- **A track has no empty state.** Its left end is an amount, not an absence, so a value the user has not set cannot be represented by the control; what "no kcal target" means is tracked in GitHub issues (`doc:product`, `doc:design`).

---

## Selection controls

- Settled in [ADR 0062](./adr/0062-ownership-is-uncapped-a-cook-ranks-three-methods.md) (`2026-12-13`).

## The setup sheet

- Settled in [ADR 0063](./adr/0063-onboarding-is-three-steps-kitchen-diet-try-it.md) (`2026-12-26`).

## Visual direction

One aesthetic: **working kitchen, not generative-AI purple.**

- Parchment / flour / olive oil / paprika / cast iron.
- Display serif for food names; practical sans for controls.
- Hairline borders, linen-tinted wells, chips like masking-tape labels.
- Photography: none required in v1. Optional later: real pantry grain, not 3D vegetables.
- Motion: the six easings and four durations of [theme.md § Motion](./theme.md#motion). `arrive`/`depart` on surfaces, `glide` on position changes; overshoot only where a finger or a landing is involved. No gradient mesh, no glow orbs.
- Light is default (kitchen daylight). Dark is a closed cupboard: iron, oil-green, warm type — not neon.

---

## Local mock

The mock is the canvases in `.kombai/canvas/`, one per surface: `index`, `landing`, `pantry`, `recipe`, `saved`, `account`, `pricing`, `brand`, `chart`, `type`, `onboarding` and `devices`. The split ran on 2026-11-17 from the single `chef-llama.canvas` that came over from the old `larder` workspace; that board was retired on 2026-12-13, with its superseded rounds kept as HTML in `.kombai/canvas/archive/` (31 files on 2026-12-26). `pricing` was dropped on 2026-11-18 and restored on 2026-12-13. `onboarding` (added 2026-11-23) carries the three steps of [the setup sheet](#the-setup-sheet) — Kitchen, Diet and Try it — with its [numeric controls](#numeric-controls) and the [selection control](#selection-controls); `devices` carries the eight device marks with their states and motion. `index.canvas` lists the surface canvases and the node ids the docs cite. **Retiring a round means exporting its HTML to `.kombai/canvas/archive/<node id>.html` and then deleting the node**, never deleting it outright; node ids are preserved because the docs cite them, and an edited node never takes a copy of its own export back, because the node is the newer of the two. **Fonts: system stacks only** ([theme.md](./theme.md#fonts)). **Not locked.**

---

## Implementation notes for the Svelte app (not done here)

- Put tokens in `*.stylex.ts` `defineVars` with `--` keys, and the non-StyleX raw CSS in `src/lib/theme/tokens.css` ([theme.md](./theme.md#native-overlays)).
- Components: `IngredientChip`, `RecipeCard`, `AccountMenu` wrapping native popover/dialog, and `SelectionTile` / `SelectionBank` for the two fields ([§ Selection controls](#selection-controls)).
- The bank's reflow and the fill's origin are container queries and derived custom properties, neither of which StyleX can express against an ancestor, so they live in the raw-CSS companion beside the component ([theme.md](./theme.md#native-overlays)).
- Do not introduce Radix/shadcn JS. Compatible **tokens only**.

---

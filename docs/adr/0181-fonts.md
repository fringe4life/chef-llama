# Fonts

- Status: Accepted
- Date: 2026-11-16, 2026-12-26
- Topic: [docs/theme.md#fonts](../theme.md#fonts)

## Decision

- **System font stacks only.** No webfonts: no Fontsource, no Fraunces, no Google Fonts `@import`/`<link>`. Payload is zero bytes.
- **Three families, three jobs.** Chrome shares the reading face: nav, buttons, controls, section headings, labels and chips are all `sans`. There is no second sans, because `system-ui` and this humanist stack resolve to the same font on iOS, Android and most Linux desktops — the fourth family was only ever visible on macOS and Windows, and barely there.

| Token (variant) | Stack | Job |
| --- | --- | --- |
| `--font-display` (`display`) | `Georgia, Gelasio, "Times New Roman", serif` | Wordmark, dish names, empty-state headlines. Never body, never labels, **never a figure** (see [Type limits](./0182-type-limits.md)). |
| `--font-sans` (`sans`) | `Seravek, "Gill Sans Nova", Ubuntu, Calibri, "Noto Sans", "DejaVu Sans", source-sans-pro, sans-serif` | Everything read or clicked: headnotes, method steps, ingredient names, nav, buttons, section headings, caps labels, chips, one-line status. |
| `--font-mono` (`mono`) | `ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace` | Every figure that aligns with another figure: ingredient quantities, step numbers, kcal, cook times, Credits and money, chart values, timestamps, ledger columns. |

- Resolves to **Seravek or Gill Sans Nova** on Apple, **Calibri** on Windows, **Roboto or Noto Sans** on Android, **Ubuntu** on Linux. Georgia everywhere it exists; Noto Serif or DejaVu Serif only where it does not.
- `display` leads with Georgia rather than `ui-serif` or Iowan Old Style. `ui-serif` gives New York in Safari and Georgia in Chrome **on the same Mac**, and Iowan Old Style is Apple-only, so the wordmark would change face by browser. One consistent serif beats two finer ones. Gelasio sits next as a metric-compatible fallback where Georgia is missing; still system stacks, still no webfont download. Stacks live in `src/lib/theme/tokens.stylex.ts`.
- `sans` leads with a named humanist face rather than `system-ui`: on macOS `system-ui` is SF Pro, a neo-grotesque, and humanist letterforms are the entire reason for this reading face.
- **Never lead a stack with a `ui-*` family.** `ui-serif`, `ui-sans-serif`, `ui-monospace` and `ui-rounded` are WebKit-only — Chromium and Gecko treat them as unknown names and skip to the next candidate, so a stack that starts with one silently loses that family on two of the three engines.
- Navigational numbers (a page count, an unaligned badge) and digits inside prose do not need `mono`. The rule is alignment, not the presence of a number.

# Type limits

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/theme.md#type-limits](../theme.md#type-limits)

## Decision

- **400 and 700 are the only weights, and 600 and 500 are gone.** Georgia, Calibri, Consolas, Menlo and DejaVu ship no semibold, so `font-weight: 600` is matched up to 700 by CSS font matching, which meant 600 rendered as 700 on Windows and as a real semibold on macOS. The product nodes carried 130 declarations at 600 (417 elements) and 24 at 500; both collapsed to 400 or 700 on 19 Nov 2026, in the direction most users already saw. Nothing in the theme sets 500 or 900; `<b>` and `<strong>` get an explicit 700 because their UA default is `bolder`, which turns 900 under a 700 parent.
- **There is no light weight.** Georgia 400 is the quietest display tone available; quiet copy is made with `--muted-foreground` and size, not `font-weight: 300`.
- `font-synthesis: none` on `:root` (see [Native overlays](./0189-native-overlays.md)) stops faux bold and faux italic, but it does **not** stop the 600 → 700 match. Georgia and Calibri have true italics; most mono faces only an oblique, so do not set `font-style: italic` on `mono`.
- **The lint weight map is `sans 400/700`, `display 400/700`, `mono 400/700`**, with no third value in any of the three. That is what `chef/no-faux-font-weight` carries.
- **Georgia's figures are old-style** — varying heights and a short 3, 4, 5, 7, 9. Never put a figure, price or time in `display`.
- **Metrics differ between the humanist faces.** Seravek, Calibri, Ubuntu and Roboto differ in x-height and advance width, so long method text breaks into a different number of lines per platform. Leave slack in fixed-height containers and never design a method step to end exactly on its last line. `font-size-adjust` is the fallback if the line count proves unstable in practice.
- **Georgia has no optical-size axis and no small caps.** Set display tracking by hand (`--tracking-display`). Real small caps are unavailable everywhere in this set, so small type is uppercase plus letter-spacing, never `font-variant-caps`.
- **`tnum` is not verified** on the Android-shipped Roboto or on distro DejaVu/Liberation builds, so a sans figure can shift width. Anything that must line up goes in `mono`, which is fixed-width by design; `font-variant-numeric: tabular-nums` on `mono` is redundant but harmless.
- **Fallback serifs are wider than Georgia.** Cap the display measure by character count (about 19 characters at 44 px) so Georgia and Noto Serif both break at a sensible point.

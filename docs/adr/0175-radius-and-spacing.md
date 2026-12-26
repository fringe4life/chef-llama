# Radius and spacing

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#radius-and-spacing](../theme.md#radius-and-spacing)

## Decision

- **Three bases, not forty absolutes.** `--spacing` `0.25rem`, `--radius` `0.5rem` and `--font-base` `1rem` are the only values to edit; every step is derived from one of them with `calc()`, so density, corner tightness and text size each move on one number. The three sit above the shadcn set the way Tailwind's `--spacing` does, and they are the only names added beyond [Chart marks](./0174-chart-marks.md).
- `--radius` is the radius base: `--radius-sm` `calc(var(--radius) * 0.5)` (chips, icon buttons); `--radius-md` `var(--radius)` (inputs, menus); `--radius-lg` `calc(var(--radius) * 1.5)` (cards); `--radius-xl` `calc(var(--radius) * 2)` (dialogs, detail sheet). Slightly squared. Multiples, not the earlier `± 4px` offsets: an offset tracks the base only while the base is 8 px, a multiple tracks it always.
- Spacing is integers of the base: `--space-N` `calc(var(--spacing) * N)` for `1`–`20`, so the ladder runs `0.25` … `5rem` and holds a 4px grid until `--spacing` moves. `--space-page` is the one exception — two values, `×5` / `×8` — and it is not a spacing step at all: it is the page gutter, so it belongs to [Page frame](./0176-page-frame.md) rather than the ladder. Chip gap `--space-2`, card padding `--space-5`.
- **Off-grid spacing snaps, and the direction is decided.** `N = round(px / 4)` with halves rounding up: 6 → `--space-2`, 10 → `--space-3`, 14 → `--space-4`, 18 → `--space-5`, 22 → `--space-6`, 46 → `--space-12`. That is what the account page already did before the rule was written (its 6 px chip gap arrived at `--space-2`, its 18 px card padding at `--space-5`), so the rule follows the board rather than the other way round. The board is drawn on a 2 px rhythm, so 226 of 1032 declarations move by 2 px and every page grew 0.3–3%; that drift is the grid doing its job. 1–3 px stay literal: a 2 px chip padding is optical, not rhythm, and rounding it to 0 or 4 changes the control's shape. Negative spacing is `calc(var(--space-N) * -1)`, never a bare `-20px`.
- Type scale as multiples of `--font-base`: `--text-2xs` `×0.625` … `--text-4xl` `×2.5` (`0.625` / `0.75` / `0.875` / `1` / `1.125` / `1.5` / `1.875` / `2.125` / `2.5rem`). **Not a ratio ladder:** the current ratios run 1.125–1.33, so a single `--ratio` would redesign this scale rather than rescale it. Four leadings stay unitless, so they reflow with a moving base instead of double-scaling: `--leading-solid` `1`, `--leading-tight` `1.2`, `--leading-ui` `1.45`, `--leading-body` `1.55`. **Four trackings** stay relative, and `zero` is one of them: it is the named absence of tracking (`0`), not a custom property, and six of the fourteen variants reference it. Beside it, `--tracking-tight` `-0.01em`, `--tracking-display` `-0.02em` and `--tracking-caps` `0.14em`.
- **The counts are per axis, and they are not equal.** A size step is visible as an absolute length (about 1 px or 6%); a leading step only inside a multi-line block, where the error accumulates per line (about 3%); a tracking step only at the size it is used at, since em scales with it (0.02em at 10 px, 0.005em at 40 px). That is why the same compression that took 9.5 / 10 / 10.5 px to 10 px yields four leadings and four trackings from 18 and 21 observed values: the board's leadings fall into three bands, plus the split between `ui` 1.45 and `tight` 1.2, which are 21% apart and do different jobs. `solid` exists because 78 elements set exactly `1`, single-line figures where `tight` would loosen the line box.
- **Two ends were open and both are now closed.** `--text-2xs` at 10 px is the floor, so the 9–10.5 px chart ticks and specimen labels keep their size instead of growing 14–33% into `xs`. `--text-4xl` at 40 px is the ceiling, landing the 38 / 42 / 44 px display type within 9%. Neither step is a ratio: the ladder is 10 / 12 / 14 / 16 / 18 / 24 / 30 / 40, and 4xl continues the same 1.13–1.29 jumps as `xl` and `2xl`. The 34 px rung was retired on 19 Nov 2026: it carried three elements and no variant, and a rung nothing selects is an invitation.
- **There is still no 13 px rung between `xs` and `sm`, and that is the decision.** `--text-xs` takes everything at or below 13, `--text-sm` 13.5–15. A dense table separates a caps label from a cell with `--muted-foreground`, uppercase and `mono`, not with a pixel of size, so a rung there would buy hierarchy the surface does not need.
- **The bands, so nothing has to be re-derived.** Values snap to the nearest step:

| token | × | px | band | board values that land here |
|---|---|---|---|---|
| `--text-2xs` | 0.625 | 10 | up to 10.5 | 9, 9.5, 10, 10.5 |
| `--text-xs` | 0.75 | 12 | 10.5 – 13 | 11, 11.5, 12, 12.5, 13 |
| `--text-sm` | 0.875 | 14 | 13 – 15 | 13.5, 14, 14.5, 15 |
| `--text-base` | 1 | 16 | 15 – 17 | 15.5, 16, 16.5, 17 |
| `--text-lg` | 1.125 | 18 | 17 – 21 | 17.5, 18, 20 |
| `--text-xl` | 1.5 | 24 | 21 – 27 | 22, 23, 24, 25, 26, 27 |
| `--text-2xl` | 1.875 | 30 | 27 – 32 | 28, 30, 32 |
| ~~`--text-3xl`~~ | 2.125 | 34 | 32 – 36 | retired 19 Nov 2026, three uses and no variant |
| `--text-4xl` | 2.5 | 40 | above 36 | 38, 42, 44 |

- **Tracking has four names and one spelling.** `zero` is the fourth and carries no custom property: it is `0`, the absence of tracking, and it is a value in the vocabulary rather than an unset, because six of the fourteen variants reference it. The three that do carry a property: `--tracking-tight` `-0.01em` for dense figures and sub-heads, `--tracking-display` `-0.02em` for display, `--tracking-caps` `0.14em` for uppercase labels. The board wrote one value two ways — `-0.02em` and `-.02em`, `0.14em` and `.14em` — so a leading zero is the only form allowed now. Odd values (`-0.012em`, `-0.015em`, `0.1em`, `0.12em`) stay literal until something needs a name for them.

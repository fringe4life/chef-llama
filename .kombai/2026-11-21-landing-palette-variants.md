# Landing page palette variants — 21 November 2026

Screen: Chef Llama landing (`/`). Solo cook, about 1–4 people, arrived to add pantry chips and get one recipe for tonight.

Reviewed from: `/workspace/critique/shots/sheet-<variant>.jpg` (desktop light, desktop dark, mobile light, mobile dark, left to right), the full-size PNGs, and source HTML in `/workspace/critique/landing/`. Ratios are from the OKLCH tokens in those files, checked against pixels on the full-size PNGs.

Focus: chrome — palette, contrast in both modes, header and nav, CTA band, buttons, credit cards, footer. Type is fixed (Georgia display, humanist sans body, monospace figures, 400 and 700 only) and was not re-litigated. Layout is shared; only the colour tokens change. Moss-and-sunflower also includes a Tokens sticker below the footer; treated as a review artifact, not product chrome.

This is the first critique of these four palettes, so there is no prior fix list to walk.

## What changed

Same page, four token sets:

- **beet-and-pistachio** — magenta/beet primary, pistachio accent, cool parchment.
- **moss-and-sunflower** — olive/moss primary, sunflower-gold accent, green-cast parchment.
- **paprika-market** — paprika/chili primary, market-green accent, warm parchment.
- **saffron-inversion** — saffron-gold primary in both modes (dark ink on gold), green accent. Light and dark invert the page, not the brand fill.

## Ship

**Paprika-market**, after one shared CSS fix to `.free__note`.

It is the only palette that already looks like a kitchen in both modes and keeps buttons, the vegan tag, and the logo mark comfortably above AA. The band caveat is an AA miss, but that miss comes from a shared 72% mix, not from paprika’s tokens, and the same fix helps the other palettes.

If tokens had to ship today with no CSS change, none of the four are clean: saffron’s light vegan tag is a blocker (1.74:1), moss’s light band caveat is a blocker (3.14:1), beet’s dark chrome fights the parchment-and-cast-iron direction, and paprika’s band caveat fails AA in both modes. Paprika is still the one to take forward because its remaining fail is the smallest and is not a token problem.

## Why

- Paprika’s `--primary` and `--accent` stay readable as fills and as text in both modes (vegan tag 6.31:1 light / 5.85:1 dark; primary buttons 6.25:1 / 6.50:1; logo toque 4.75:1 in light, above the 3:1 UI bar). The other three each break at least one of those roles.
- The page already feels like parchment and cast-iron: warm ground, chili-red hardware, market green on the mark and pack flags. That matches the working Chef Llama direction better than magenta, a mid olive, or a gold that does not invert.
- Saffron is the only palette whose band caveat already meets AA in both modes (5.20:1 / 6.03:1), but in light mode `.tag` paints “vegan” in gold on the card at 1.74:1, which a cook cannot read.
- Moss’s dark mode is strong; its light `--primary` is simply too light, so the offer caveat, the header button, and the vegan tag all sit on the edge or fail.

## True of all four

- **Fix first (shared CSS):** `.free__note` is `text-xs` (12px) at `color-mix(in oklab, var(--primary-foreground) 72%, var(--primary))`. The inherited “Credits” link uses the same colour. This is the mix that quietly fails the offer caveat.
  - moss light: **3.14:1** — blocker (cannot comfortably read the caveat)
  - paprika light: **4.05:1** — AA fail
  - paprika dark: **4.36:1** — AA fail
  - beet light / dark: **4.57:1** / **4.67:1** — legal but fragile
  - saffron light / dark: **5.20:1** / **6.03:1** — pass
  - Fix: raise the foreground share until the note hits 4.5:1 in every palette (about 85–90%, or use `primary-foreground` and quiet the line with size/weight, not a fade toward the band). Recheck all four after the change.
- Band title and “Start cooking” link use `primary-foreground` on `primary` and pass in every palette, including beet’s dark pink band (title 7.01:1). The coordinator’s flag on that pink band is right as a look-and-feel problem; it is not a title-contrast failure.
- Header, nav, credit-card layout, and footer are shared and work: sticky sign, “Start cooking” is the primary action and in reach (header button 44px tall, cutlery plate 40px, `foreground` on `card`), starter pack is the filled CTA, “Best rate” is a flag not a second fill button, appearance switch (System / Light / Dark) is obvious. Body and card text are AAA in every palette. Header `.btn` hover mixes (`primary` 92% + `foreground`) still pass.
- Nav is 10px uppercase mono in `muted-foreground`. Contrast is fine (about 6.3:1+), but the size is tight. Shared, minor; not a palette issue.
- `.pack__buy` is 40px tall and `text-xs` / 700. Outline packs use `foreground` on `card` (AAA). Starter uses the primary button pair.

## Ranking

1. **Paprika-market** — ship, after the shared note fix.
2. **Saffron-inversion** — best band contrast today; blocked in light by primary-as-text.
3. **Moss-and-sunflower** — dark mode is ready; light primary and accent are too light.
4. **Beet-and-pistachio** — most of the math passes; the magenta chrome is the least kitchen-real, and dark pink reads neon.

## Paprika-market

Verdict: the palette to take forward. Warm parchment, chili hardware, market green. One AA miss, and it is the shared note mix.

Fix first:

1. Band caveat and “Credits” link fail AA in both modes (light `#F0C4B6` on `#B52810` at 4.05:1; dark `#58241A` on `#F57055` at 4.36:1), at 12px. Apply the shared `.free__note` fix and recheck both modes.

Worth fixing: none other in the chrome.

Working well: vegan tag (`primary` on `card`) 6.31:1 / 5.85:1; “Start cooking” and “Buy Starter pack” 6.25:1 / 6.50:1; logo toque (`accent` `#367C14` on `#FCF4E1`) 4.75:1, passes the 3:1 UI bar; swap line uses the accent+foreground mix and is 8.30:1 in light. Credit-card rails and “Starter pack, once only” / “Best rate” flags read clearly in both modes. Dark mode is cast-iron with ember coral, not neon.

## Saffron-inversion

Verdict: do not ship until light mode has a text-safe primary (or the tag stops using primary). The gold band is the most readable of the four.

Fix first:

1. `.tag` and `.tag__dot` are `color: var(--primary)` at `text-xs`. In light mode that is `#F5B623` on card `#FDFAF0` at **1.74:1**. The “vegan” label on the example recipe is almost invisible. Fix: add a darker `--primary-text` (or equivalent) for light, and point tags, dots, and any other primary-as-text uses at it. Leave the gold fill for buttons and the band, where dark ink already passes (title 9.22:1 light / 10.96:1 dark; note already AA).

Worth fixing:

- Raw `--accent` as body text is 4.14:1 on the light page (fails AA at 12–14px; the toque still passes 3:1 UI). The swap line already mixes accent 60% with foreground and is 7.58:1 — use that pattern anywhere accent is text.
- Light and dark bands are nearly the same gold, so the two modes feel less distinct, and in light the band sits close to the parchment. If this palette is kept, give the light band a slightly deeper saffron or a clearer edge so the offer still reads as a band, not a wash.

Working well: once ink sits on the gold, the offer is the easiest to read of the four. Dark mode is parchment-inverted — iron ground, saffron hardware. Starter button and footer “System” chip are clear (dark ink on gold, 10.96:1).

## Moss-and-sunflower

Verdict: dark mode is in good shape. Light `--primary` (and light `--accent` on the mark) are too light to carry this chrome.

Fix first:

1. Light band caveat is **3.14:1** (`#CED9B7` on `#5C8000`). The “First come first served… Credits when you need more.” line is too faint, especially on mobile. Shared `.free__note` fix is required here; if that is not enough, darken light `--primary`.

Worth fixing:

- Light `--primary` is sitting on the AA line for everything that uses it as a fill or as text: header “Start cooking” and “Buy Starter pack” 4.52:1 (14px/12px at 700, which is not large text, so 4.5:1 is required); vegan tag 4.52:1; primary as text on the page 4.27:1. Darken light `--primary` (it is `oklch(0.552 …)`) until those pairs are comfortably above 4.5:1, ideally around 5.5:1, then recheck the dark pair so it does not go too light.
- Logo toque in light: accent `#E6A313` on `#F6F7EB` is **2.02:1**, below the 3:1 UI minimum. Darken light `--accent` or mix the crown with foreground.

Working well: dark mode — title 8.00:1, note 4.92:1, vegan 7.39:1, gold accent on the dark ground 11.22:1. Herb-and-sunflower is kitchen-real once the light tokens are heavier.

## Beet-and-pistachio

Verdict: the numbers are mostly legal; the chrome does not feel like Chef Llama. Ranked last for direction, not for math.

Fix first: none that block reading, except the shared note mix should still be tightened (4.57:1 light / 4.67:1 dark — both scrape AA and look washed, especially the dark-pink caveat).

Worth fixing:

- Dark `--primary` `#F36FB8` with dark ink `#1E0915` is 7.01:1 on the title, so the dark-mode pink band is not a title-contrast failure. It still reads as neon, closer to the rejected night-service energy than to parchment and cast-iron. If this palette is kept, use a deeper beet in dark (nearer the light `#A2026A`) so the band and “Start cooking” chip stay kitchen-like, and keep the dark ink.
- Logo toque in light: accent `#7E9926` on `#F5F2EA` is **2.91:1**, just under 3:1 UI. Slightly darker pistachio on `.mk-crown`.
- Magenta as the main hardware (header button, band, pack rails, appearance “System”) feels more cosmetics than a kitchen, even when contrast passes (primary buttons 7.29:1 / 7.01:1; vegan 7.46:1 / 6.28:1).

Working well: body and button contrast are actually among the strongest. Light band title is AAA (7.29:1). Credit-card structure is as clear as the others; the pink rails in dark are just louder than they need to be.

## WCAG contrast failures (AA, 4.5:1 for this type; 3:1 for UI graphics)

| Location | Palette | Mode | Ratio | Bar |
| --- | --- | --- | --- | --- |
| `.free__note` + Credits link, 12px, on the band | moss-and-sunflower | light | 3.14:1 | body 4.5 — **blocker** |
| same | paprika-market | light | 4.05:1 | body 4.5 — fail |
| same | paprika-market | dark | 4.36:1 | body 4.5 — fail |
| `.tag` / `.tag__dot` “vegan” (`primary` on `card`) | saffron-inversion | light | 1.74:1 | body 4.5 — **blocker** |
| primary as text on the page | saffron-inversion | light | 1.61:1 | same role as the tag |
| primary as text on the page | moss-and-sunflower | light | 4.27:1 | body 4.5 — fail |
| `.mk-crown` toque (`accent` on `background`) | moss-and-sunflower | light | 2.02:1 | UI 3.0 — fail |
| same | beet-and-pistachio | light | 2.91:1 | UI 3.0 — fail |
| raw `--accent` as body text on the page | beet-and-pistachio | light | 2.91:1 | body 4.5 and UI 3.0 |
| same | moss-and-sunflower | light | 2.02:1 | same |
| same | saffron-inversion | light | 4.14:1 | body 4.5 — fail (UI passes) |

Just over the line (treat as fragile, not fails): beet `.free__note` 4.57:1 / 4.67:1; moss light primary button and vegan tag 4.52:1; saffron light accent-foreground on accent 4.49:1 if that pair is used for small text (not used as a landing button here).

## Could not judge

Focus, keyboard, and error/empty states, beyond the hover mixes in CSS (those still pass). Whether `prefers-reduced-motion` pauses the fork animation on the header plate. Live focus rings (`--ring`).


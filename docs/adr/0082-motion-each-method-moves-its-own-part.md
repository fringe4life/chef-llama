# Motion: each method moves its own part

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#motion-each-method-moves-its-own-part](../icons.md#motion-each-method-moves-its-own-part)

## Decision

- The glyph is **three stacked layers, not one drawing**, so a part can move without redrawing the mark: **body** (vessel, case, fixed handles), **part** (the one thing the method opens, lifts or throws) and **tendrils** (steam or heat). Each is its own `<symbol>` referenced from its own `<svg>` inside the tile, so a CSS transform on the layer moves the part alone and the body stays still.
- Rest is a cold kitchen. Hover and focus light it, chosen keeps it lit, pressed snaps it shut. The movement is what says "you could cook in this"; the surface change only confirms it.
- Only the part moves, and each method has its own:

| Method | Part | Hover and focus | Chosen |
|---|---|---|---|
| Fry pan | food and leaf | tossed 9% up, tipped 7° | settles 4° up, tendrils up |
| Saucepan | lid and knob | lifted 13%, tilted 8° | off: 21% up, 13° |
| Oven | door: window and handle | dropped 7%, foreshortened 10% | 11% and 17% |
| Air fryer | drawer | out 14% | out 22% |
| Slow cooker | lid and knob | lifted 8%, tilted 4° | 13% and 7° |
| Pressure cooker | regulator and weight | rocking ±11° | held at 10° |
| Grill | flame | 28% taller, flickering | 45% taller |
| No cook | leaves | lifted 11°, tipped 6° | 6% up, 3° |

- **Tendrils are the heat.** They rise from 0.3 to full on hover, focus and chosen, and a chosen tile emits them once rather than looping. The pressure cooker's two are jets that pulse sideways instead of rising. There is no tendril layer on the air fryer or no-cook: a closed box and a cold bowl do not steam.
- **Pressed is the physical inverse.** The lid closes and the drawer shuts on `:active`, so a click reads as a thing being pushed rather than a colour being swapped.
- Motion is `transform` and `opacity` only — no layout, no width animation — and it runs on the same custom properties that paint the parts, so a cold or at-limit tile needs no separate rules.
- **One timing set, the theme's, shared with the Diet bank.** The part moves on `--ease-glide` at `--duration-base` (250 ms) and the press returns it on the same transition; a hover changes surface, border and pocket on `--ease-linear` at `--duration-tick`. Below the tile, the wash arrives on `--ease-arrive` at `--duration-base` and leaves on `--ease-depart` at `--duration-quick`, the rank pocket seals on `--ease-squish`, and the numeral lands on `--ease-arrive` delayed `--duration-tick`. `--duration-slow` is unused by either field. The strokes that used to be literal — `cubic-bezier(0.23, 1, 0.32, 1)` at 320 ms on the Diet boards — are the `arrive`/`glide` pair now.
- **Steam is one emission, not a loop.** The tendril layer plays `rise` once per selection: 1500 ms, opacity 0 → 0.62 → 0, with a per-device `--sd` offset so eight tiles do not pulse in unison. It rises and fades and never comes back down. The canvases loop it only so the steam stays visible while a board is being reviewed; the product emits once, on the press that checks the tile.

- **Chosen is a fill, not a tint.** Gold is a fill and never words ([theme.md](../theme.md)), so the chosen tile becomes gold and its text is `--primary-foreground`; the rank's pocket is the only inverted shape in the control.
- **At the limit the rest go cold, not dim.** Once three are chosen the other five draw as empty vessels — dashed tile, no gold, no leaf, no steam — so the set always reads as a kitchen rather than a disabled form. Nothing changes opacity in the form.
- **The rank is array order.** 1 is the primary method, 2 and 3 are fallbacks; removing one closes the gap, so the numbers always run 1..n. The boards number the tiles from the checked inputs in DOM order, which is correct only while the array order equals it; the app renders the index of its own array, because a Cook may pick in any order.

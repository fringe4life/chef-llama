# The eight cooking methods

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#the-eight-cooking-methods](../icons.md#the-eight-cooking-methods)

## Decision

- The `method` enum is `fry-pan`, `saucepan`, `oven`, `air-fryer`, `slow-cooker`, `pressure-cooker`, `grill`, `no-cook`. Ownership is every method the Cook has, with no cap, recorded at onboarding. For a cook, `devices` is an optional array of three ranked choices from that set, in order — a separate list from ownership.
- One glyph per method, and one only. Labels are **Fry pan** (not skillet — that is not the NZ word), **Saucepan**, **Oven**, **Air fryer**, **Slow cooker**, **Pressure cooker**, **Grill**, **No cook**.
- The control shows them in enum order, which is also the physical order of a kitchen: hob (`fry-pan`, `saucepan`), oven, appliance (`air-fryer`, `slow-cooker`, `pressure-cooker`), fire (`grill`), none (`no-cook`). Fry pan and saucepan are adjacent at the head of the hob group so the pair is compared where it is most likely to be confused.
- Every glyph is drawn on a 24-unit grid with a 1.9-unit outline at 24 px, and is built from the same five parts.

| Part | Paint | Job |
|---|---|---|
| Vessel / case | `--foreground` outline, no fill | The object itself: pan, pot, oven body, capsule, grate, bowl |
| Solid parts | `--foreground` fill | Handles, lugs, knobs, door handles, drawer pulls, clamps |
| Food / heat | gold fill | Contents in an open vessel, or the element behind a window. Mix `--primary` 68% with `--foreground` so the gold holds at 16 px in both schemes |
| Garnish | green fill (`--accent-text`) | One leaf or tick, never more |
| Steam | `--foreground` mixed 52% with `--background`, at 0.45 opacity | Two detached arcs, one at 20 px, none at 16 px |

- **The three codes are semantic, not decoration.** Gold means contents or heat. Green means raw. Steam means an opening: a lidded pot steams at the lid, a closed oven shows a gold element instead of steam, and **no-cook has no gold and no steam at all** — the absence is the message.
- **Fry pan and saucepan must not be confusable**, and the difference is carried by shape alone. Same family, same parts, nothing shared above the base line:

| | Fry pan | Saucepan |
|---|---|---|
| Body | 13.4 units wide, 5.2 deep, open bowl | 10 wide, 8.5 deep, straight wall with a rim lip |
| Handle | one long bar leaving the rim at −8°, 6.8 long | none. Two short lugs at mid-wall |
| Lid | none | domed, with a knob |
| Reads as | shallow and wide | tall and deep |

- A lidded vessel shows its contents as a short gold band **inside** the rim, not as a stripe across the body.
- Size ladder: **48 px** for a large tile, **40 px** in the field, **32 px** on documentation and in the state matrix, **20 px** and **16 px** for the inline recipe mark. 40 is confirmed for both fields — the Diet requirements bank and the `/pantry` devices — after 44 was drawn and dropped on 26 Nov 2026. 48 is what a field tile becomes at two across on a phone, so the field never draws 48 at rest. The 16 px cut drops the tendril layer entirely and widens the outline to 2.55 units; nothing else is removed.
- **`--sw` is in viewBox units, not pixels**, so the outline rides the box: `1.5` on the 24-unit grid renders 2.5 px at 40 and 3 px at 48, and the 32 px samples widen to `2.2` to hold the same visual weight. A size and its outline are one cut, never two decisions.

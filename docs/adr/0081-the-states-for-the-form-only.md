# The states, for the form only

- Status: Accepted
- Date: 2026-11-26
- Topic: [docs/icons.md#the-states-for-the-form-only](../icons.md#the-states-for-the-form-only)

## Decision

- The field tiles are the only place the marks carry states — the devices field and the Diet requirements bank, which share one tile ([design.md § Selection controls](../design.md#selection-controls)). The inline recipe mark is one flat colour: no layers, no interaction.
- Six states, and each changes the surface, the vessel or both:

| State | Surface | Glyph | Rank |
|---|---|---|---|
| Rest | `--card`, hairline `--border` | cold: the part is closed, tendrils at 0.3 | — |
| Hover | `--secondary`, rim mixed 48% toward `--foreground` | the part moves to its hover pose, tendrils rise to full | — |
| Focus-visible | 2 px `--ring`, offset 2 px (as [design.md](../design.md#native-browser-components)) | same as hover, so a keyboard Cook sees the heat too | — |
| Pressed | `--muted`, 1 px down | the part returns to rest: the lid shuts, the drawer closes | — |
| Chosen | `--primary` fill, `--primary-foreground` ink | the part holds its open pose, tendrils rise once | 20 px pocket at the tile's top corner, inverted to `--primary-foreground`, digit `--primary` |
| At limit | dashed `--border`, transparent | cold again: no gold, no leaf, no tendrils, part at rest | — |

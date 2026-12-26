# Staples

- Status: Accepted
- Date: 2026-11-27, 2026-12-26
- Topic: [docs/product.md#staples](../product.md#staples)

## Decision

- Staples are **user-chosen and customisable**, not a fixed app list.
- **A tick means the staple stays off the ingredient list** (26 Nov 2026) — not "in case you forgot". The Recipe may still bring one in through `need` when the dish wants it, and the reason the list is the Cook's own is that a Cook may be allergic to butter or dislike pepper. The tick and the hint carry that meaning; there is no `assumed` label.
- **Chip minimum:** Generate requires **≥3 non-staple** pantry chips. Staples do **not** count toward that minimum.
- **Dedupe against pantry chips:** when a cook chip resolves (canonical name or alias via the NZ pantry seed) to one of the user’s staples, do **not** add a second chip. Show a short inline note (for example “Olive oil is already in your staples”) and clear the input. Never block or scold.
- Autocomplete **hides** staples or **greys** them with a **staple** tag.
- The **server also dedupes** so the AI prompt lists each ingredient only once.
- Exact edit UX (onboarding vs Diet settings) and max list length: `doc:product`.

# Light and dark

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/theme.md#light-and-dark](../theme.md#light-and-dark)

## Decision

- **`light-dark()` only** + `color-scheme`. No `.dark` class fallback, no `mode-watcher`.
- **No cookies.** The theme is never server-rendered (a cookie read would `Vary` or poison Workers Cache on public pages).
- A small **blocking inline script** is the first child of `<body>` in `app.html`. It reads the saved choice from `localStorage` and sets `data-colorscheme="light" | "dark"` on `<body>` (approved placement: `:has()` cannot match an attribute on `<html>` itself, so it lives on `<body>`), or leaves it unset for "system". Because it blocks parsing before any body content, there is no flash. It also wires the theme radios (`#scheme-system` / `#scheme-light` / `#scheme-dark`) to update the attribute and `localStorage`.
- CSS detects the choice with `:has()` on the data attribute:
  ```css
  :root { color-scheme: light dark; }                                   /* no attribute: follow the OS */
  :root:has(> body[data-colorscheme="light"]) { color-scheme: light; }
  :root:has(> body[data-colorscheme="dark"]) { color-scheme: dark; }
  ```
- This inline script is the only script on public pages (see [caching.md](../caching.md)).
- `build.cssTarget` = browsers with `light-dark()`, or Vite polyfills `color-scheme`.

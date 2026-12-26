# Password Toggle Input

A dual-theme (light/dark) password field with a single native `<input>`, animated eye/slash visibility toggle that preserves caret selection, diagonal 8×8 Bayer ordered-dither canvas sweep, Caps Lock detection (`role="status"`), and an embedded DM Mono font (SIL Open Font License 1.1 included in `<style>`).

- **Theming:** Responds to `.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme` (redrawing the dither canvas live via `MutationObserver`). `preview.html` includes a standalone theme toggle synced to `localStorage`.
- **Performance & Motion:** Honors `prefers-reduced-motion`, resizes via `ResizeObserver`, and pauses active `requestAnimationFrame` sweeps on `visibilitychange`.
- **Usage:** Copy `code.html` for the scoped fragment or open `preview.html` for the standalone demo. When rendering multiple fields on one page, assign unique IDs to `account-password` and `account-password-hint` and update their `for`, `aria-controls`, and `aria-describedby` references.

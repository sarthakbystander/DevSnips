# Password Toggle Input

A dark-first password field with a single native `<input>`, animated eye/slash visibility toggle that preserves caret selection, diagonal 8×8 Bayer ordered-dither canvas sweep, Caps Lock detection (`role="status"`), and an embedded DM Mono font (SIL Open Font License 1.1 included in `<style>`).

- **Self-contained CSS:** Scoped under `.ds-password` so it drops cleanly into Tailwind or plain HTML pages without leaking resets.
- **Performance & Motion:** Honors `prefers-reduced-motion`, resizes via `ResizeObserver`, and pauses active `requestAnimationFrame` sweeps on `visibilitychange`.
- **Usage:** Copy `code.html` for the scoped fragment or open `preview.html` for the standalone demo. When rendering multiple fields on one page, assign unique IDs to `account-password` and `account-password-hint` and update their `for`, `aria-controls`, and `aria-describedby` references.

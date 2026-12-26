# Destructive Button Primary

A dual-theme semantic crimson destructive button with a pointer-reactive ASCII-dither canvas, diagonal click ripple (`destructiveaction` custom event), disabled counterpart, and embedded Space Grotesk Bold font (SIL Open Font License 1.1 included in `<style>`). Use explicit labels and require confirmation for irreversible operations.

## Features

- **Theming:** Responds to `.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme` (redrawing cached CSS color stops live via `MutationObserver`). `preview.html` includes a standalone theme toggle synced to `localStorage`.
- **Optimizations:** Dropped the unused regular (`400`) TTF weight (~115 KB saved) and dead arrow styles, cached CSS token stops outside the `requestAnimationFrame` loop, capped canvas DPR at `2`, precomputed static ASCII grid weights and stipple coordinates on resize, and paused active animation frames on `visibilitychange` and `prefers-reduced-motion`.
- **Scoping:** Styles and JS are scoped under `.ds-destructive-group` so `code.html` embeds cleanly alongside other DevSnips buttons without global resets or collisions.

## Usage

```bash
npx devsnips add Tailwind/Components/Buttons/destructive-button/primary
```

Copy `code.html` for the scoped fragment or open `preview.html` for the standalone demo.

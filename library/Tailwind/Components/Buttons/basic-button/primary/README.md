# Basic Button Primary

A dual-theme monochrome primary button featuring a pointer-reactive ASCII-dither canvas, diagonal click ripple (`primaryaction` custom event), subtle arrow hover nudge, disabled counterpart, and embedded Space Grotesk Bold font (SIL Open Font License 1.1 included in `<style>`).

## Features

- **Theming:** Responds to `.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme` (inverting between dark-on-silver and light-on-charcoal and redrawing the canvas live via `MutationObserver`). `preview.html` includes a standalone theme toggle synced to `localStorage`.
- **Optimizations:** Dropped the unused regular (`400`) TTF weight (~115 KB saved), capped canvas DPR at `2`, precomputed static ASCII grid weights and stipple coordinates on resize, and paused active `requestAnimationFrame` loops on `visibilitychange` and `prefers-reduced-motion`.
- **Scoping:** Styles and JS are scoped under `.ds-primary-group` so `code.html` embeds cleanly without global resets or collisions.

## Usage

```bash
npx devsnips add Tailwind/Components/Buttons/basic-button/primary
```

Copy `code.html` for the scoped fragment or open `preview.html` for the standalone demo.

## File Structure

- `code.html` — self-contained scoped snippet
- `preview.html` — standalone demo with theme toggle
- `metadata.json` — metadata
- `README.md` — this file

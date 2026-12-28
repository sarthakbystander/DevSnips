# Carbon Fluid Button

An interactive dark carbon loading button that fills with a flowing pixel-wave `<canvas>` progress animation, displays a tabular percentage readout and bottom progress bar, transitions into a checkmark completion state, and resets cleanly back to idle.

## When to use

- Action buttons where a short, self-contained progress and completion sequence gives tactile feedback (for example loading a bundle, importing assets, or browsing a resource set).
- Interfaces that want a zero-dependency, self-contained HTML/CSS/JS button snippet.

## Install

```bash
npx devsnips add Vanilla/Components/Buttons/carbon-fluid-button
```

Copy `code.html` directly into your page. Styles are scoped to `.carbon-fluid-btn` and scripts are scoped to the sibling `<button data-carbon-fluid-button>`, so multiple instances can coexist safely without ID or style collisions.

## Customization

- **Idle label:** Edit the text inside `[data-label]` — the script captures it on mount and restores it automatically after the completion state resets.
- **Duration:** Change `3800` (loading progress duration in ms) and `2200` (completion hold time in ms) in the inline `<script>`.
- **Tokens:** References `--ds-font-sans`, `--ds-weight-medium`, `--ds-radius-lg`, `--ds-muted`, and `--ds-border-strong` with embedded Swiss fallbacks and `@media (prefers-color-scheme: dark)` overrides. Include `library/Vanilla/Components/tokens.css` globally to re-theme alongside other Vanilla components.
- **Progress source:** Replace the elapsed-time `p = clamp((t - start) / 3800)` calculation with real async progress values when wiring to a fetch or upload task.

## Accessibility

- Uses a native `<button type="button">` with keyboard activation (`Enter` / `Space`), `:focus-visible` outline, and `cursor: progress` while loading.
- Toggles `aria-busy="true"` during loading and announces `Loading components` / `Ready` through a visually hidden `aria-live="polite"` region while marking the per-frame percentage readout `aria-hidden="true"` so screen readers are not flooded.
- Checks `prefers-reduced-motion: reduce` dynamically in both CSS and JS: skips the wave wobble, flowing drift, press/completion Web Animations, and SVG stroke-draw animation while preserving the clean progress fill and state transitions.

## Responsive behavior

- Fluid width up to `304px` (`width: min(304px, 100%)`) with `ResizeObserver`-driven high-DPI `<canvas>` sizing and `text-overflow: ellipsis` on the label.
- Hover shadow elevation is gated behind `@media (hover: hover)` to prevent sticky hover states on touch screens.

## Dependencies

- None (vanilla HTML, CSS, Canvas 2D API, and Web Animations API with graceful fallback).

## Files

`code.html` · `metadata.json` · `README.md`

# Circular Arc Timeline

An interactive neumorphic circular timeline featuring a recessed HTML5 canvas arc groove, spring-eased pointer dragging, keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`), live milestone announcements, and an embedded WebP sprite sheet (`1200×800`, optimized from the original `1536×1024` PNG).

- **Technology:** Vanilla HTML/CSS/JS (self-contained fragment; centers standalone via `:has()`)
- **Category:** Components / Other
- **Theme:** Light and dark neumorphic surfaces (`prefers-color-scheme`, `.dark` / `.light`, and `data-theme="dark" | "light"`; canvas arc redraws reactively via `MutationObserver`, with a standalone corner toggle when opened directly)
- **Accessibility:** `aria-live="polite"` milestone description, `aria-pressed` markers/illustrations, `:focus-visible` outlines, keyboard navigation, and `prefers-reduced-motion` support
- **Performance:** Canvas DPR capped at `2`, `ResizeObserver`-driven sizing, and `visibilitychange` pausing of in-flight settle frames
- **Sample content:** Includes Earth history milestones; edit the `milestones` array and `--sheet` sprite URI in `code.html` to customize

**Responsive:** Yes

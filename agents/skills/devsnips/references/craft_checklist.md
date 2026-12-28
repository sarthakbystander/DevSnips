# DevSnips Craft & Token Checklist

Apply this checklist whenever creating, adapting, or reviewing a DevSnips resource.

## 1. Monochrome ASCII Material Design Tokens

Use these canonical tokens from root `tokens.css` (and `tokens.tailwind.css` for Tailwind v4 / `library/Vanilla/Components/tokens.css` for Vanilla):

| Property | Token / Value |
|---|---|
| Typography | `Space Grotesk`, `15px`, `700` (`DM Mono` for technical values & shortcuts) |
| Button height | `49px` (`--ds-btn-height`) |
| Border radius | `9px` (`--ds-btn-radius`) |
| Border width | `1px` (`--ds-btn-border-width`) |
| Light background | `#f5f5f5` (`--ds-bg-light`) |
| Dark background | `#181818` (`--ds-bg-dark`) |
| Primary surface — light | `#222222` (`--ds-btn-surface`) |
| Primary surface — dark | `#e5e5e5` (`--ds-btn-surface`) |
| Destructive surface | `#a52736` (`--ds-btn-danger-surface`) |
| Animation duration | `220–280ms` (`--ds-btn-duration: 240ms`) |
| Animation easing | `cubic-bezier(.22,.8,.28,1.06)` (`--ds-btn-ease`) |
| Texture | Procedural ASCII (`08X8S0+010X:`) and fine dithering (`--ds-btn-texture*` or `<canvas>`) |
| Depth | Subtle bevels and layered shadows |

## 2. Design Guide for AI Agents — DevSnips Monochrome ASCII Material

Design premium, minimal components for developer tools using these principles:
- Use monochromatic colors by default, with semantic colors only where necessary (e.g., `#a52736` destructive).
- Use **Space Grotesk** for UI typography and **DM Mono** for technical values, IDs, shortcuts, and numeric readouts.
- Create material depth through subtle bevels, directional lighting, recessed surfaces, and realistic layered shadows.
- Incorporate fine **procedural ASCII and dither textures** without compromising text readability (preserve high-contrast center under labels — avoid plain radial dot grids).
- Use precise, purposeful microinteractions such as fluid focus rings, directional ripples, and pointer-responsive lighting.
- Maintain consistent sizing, spacing, typography, and border radii across component variants.
- Support light and dark themes controlled by the host website (`.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme`).
- Preserve accessibility, keyboard navigation, and reduced-motion support.

**Avoid:** excessive glow, generic gradients, unnecessary badges, oversized shadows, decorative text, plain dot grids, and animations without purpose. Every component should feel like a carefully engineered physical object rather than a generic AI-generated interface.

## 3. Motion & Canvas Performance
- Respect `prefers-reduced-motion: reduce` (CSS `motion-reduce:*` or media query; JS `matchMedia('(prefers-reduced-motion: reduce)')`).
- Specify exact transition properties — never `transition: all`.
- Never animate high-frequency keyboard-initiated actions (e.g., `⌘K` / `/` focus).
- Gate hover effects behind `@media (hover: hover) and (pointer: fine)` where applicable and add tactile `:active` press feedback.
- For `<canvas>` / WebGL / `requestAnimationFrame` loops:
  - Cap DPR (`Math.min(window.devicePixelRatio || 1, 2)`).
  - Precompute static noise grids and stipple coordinates outside the frame loop.
  - Cache CSS token stops outside `draw()` (update on resize/theme change).
  - Pause/clear when `document.hidden` (`visibilitychange`) and exit when `!element.isConnected`.
  - Provide a calm static fallback when reduced motion is enabled.

## 4. Accessibility & Responsiveness
- Use native semantic HTML (`<button>`, `<nav>`, `<table>`, `<dialog>`, `<input>`) before ARIA.
- Include visible `:focus-visible` outlines, accessible names (`aria-label` on icon-only controls), and `role="status"` / `aria-live="polite"` for async feedback.
- Verify **≥ 4.5:1** contrast for body/muted text and **≥ 3:1** for UI boundaries in both light and dark themes.
- Verify zero horizontal overflow at `375×812` mobile and `1280×800+` desktop.

## 5. Packaging & Metadata
- React components ship TypeScript-first `code.tsx`, JS parity `code.jsx`, `preview.html`, `metadata.json`, and `README.md`.
- Every `metadata.json` has a non-empty `description`, `tags`, accurate `type`, and zero dangling `related` slugs.
- Run before merging:
  ```bash
  python scripts/tooling/indexing/rebuild_index.py
  python scripts/tooling/indexing/build_resource_indexes.py
  python scripts/tooling/validators/validate.py
  python scripts/tooling/validators/check_md_links.py
  python scripts/tooling/validators/check_agent_doc_paths.py
  ```

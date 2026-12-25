# DevSnips Craft & Token Checklist

Apply this checklist whenever creating, adapting, or reviewing a DevSnips resource.

## 1. Design Tokens & Color
- Reuse semantic tokens from root `tokens.css` (`--ds-bg`, `--ds-surface`, `--ds-surface-2`, `--ds-foreground`, `--ds-muted`, `--ds-subtle`, `--ds-border`, `--ds-border-strong`, `--ds-accent`, `--ds-accent-fg`, `--ds-accent-soft`) or `tokens.tailwind.css` for Tailwind v4.
- Keep one neutral zinc ramp + one cobalt accent (`#1d4ed8` light / `#60a5fa` dark). Avoid mixing competing hue accents on the same surface.
- Measure foreground/background contrast: **≥ 4.5:1** for body/muted text and **≥ 3:1** for UI boundaries/large text in both light and dark themes.
- Support both light and dark modes (`.dark` / `data-theme="dark"` in CSS/Tailwind; `--ds-*` tokens in Vanilla). Document intentionally dark-first pieces in `metadata.json` and `validate.py`.

## 2. Motion & Canvas Performance
- Respect `prefers-reduced-motion: reduce` (CSS `motion-reduce:*` or media query; JS `matchMedia('(prefers-reduced-motion: reduce)')` check).
- Keep UI transitions under `250ms` using `--ds-ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Specify exact properties — never `transition: all`.
- Never animate high-frequency keyboard-initiated actions (e.g., `⌘K` / `/` focus).
- Gate hover effects behind `@media (hover: hover) and (pointer: fine)` where applicable and add tactile `:active` press feedback (`scale(0.97)`).
- For `<canvas>` / WebGL / `requestAnimationFrame` loops:
  - Cap DPR (`Math.min(window.devicePixelRatio || 1, 2)`).
  - Pause/clear when `document.hidden` (`visibilitychange`) and exit when `!element.isConnected`.
  - Provide a calm static fallback when reduced motion is enabled.

## 3. Accessibility & Responsiveness
- Use native semantic HTML (`<button>`, `<nav>`, `<table>`, `<dialog>`, `<input>`) before ARIA.
- Include visible `:focus-visible` outlines, accessible names (`aria-label` on icon-only controls), and `role="status"` / `aria-live="polite"` for async feedback.
- Verify zero horizontal overflow at `375×812` mobile and `1280×800+` desktop.

## 4. Packaging & Metadata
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

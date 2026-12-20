# AGENTS.md — Minimal Style Kit

Guidance for an AI coding agent installing and adapting `monochrome-style`.

## What this kit is

A 10-section Tailwind CSS style kit containing the canonical `Tailwind/Sections/*/minimal` resources (`Logos`, `Stats`, `Testimonials`, `Blog`, `Team`, `FAQ`, `Newsletter`, `Contact`, `Footer`, `404`). All 10 sections share one restrained minimal visual language and typographic hierarchy.

## Rebranding order

1. **Preserve the shared visual language:** Keep the monochrome neutral palette, border weights, and spacing rhythm consistent across every page so the site reads as a single design system.
2. **Establish shared site chrome:** Mount `Footer/minimal` across all pages and wire `404/minimal` as the fallback route.
3. **Compose page-specific sections:** Group `Logos`, `Stats`, and `Testimonials` on your landing/about pages; `Blog` and `Team` on editorial/company pages; `FAQ`, `Newsletter`, and `Contact` on conversion/support pages.
4. **Replace content:** Swap placeholder brand names, articles, team bios, metrics, and form endpoints.

## Shared files & contracts

- Installed resources live under `./devsnips/tailwind/sections/<family>/minimal/`.
- Each resource ships `code.html` (focused markup + any scoped `<script>` using `addEventListener`).
- Interactive controls (such as `FAQ/monochrome` accordion toggles and `Newsletter/monochrome` / `Contact/monochrome` forms) use scoped `addEventListener` handlers.

## Do not break

- **Contrast & ARIA:** Maintain WCAG-compliant contrast between foreground/background tokens, and preserve `aria-expanded`, `aria-label`, and `focus-visible:` rings.
- **Reduced motion:** Respect `motion-reduce:` / `prefers-reduced-motion` on transitions.
- **No inline event handlers:** Keep all JS event wiring in scoped `<script>` blocks via `addEventListener`.
- **Visual consistency:** Do not introduce mismatched visual languages or border radii into individual sections—apply any theme adjustment globally.

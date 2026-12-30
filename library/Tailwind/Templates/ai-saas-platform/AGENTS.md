# AGENTS.md — AI SaaS Platform (Nexus AI)

Guidance for an AI agent adapting this template. Read this before editing.

## What this template is

A flagship 11-page (+ gallery) website template for an AI SaaS startup (**Nexus AI**, a fictional unified AI inference, eval, and observability platform). Built with **Tailwind CSS v3.4.17** (precompiled into `tailwind.css`), vanilla HTML, bespoke local raster art (`assets/images/*.jpg`), and scoped vanilla JS. Zero frameworks, zero runtime CDN CSS.

## Design system — Obsidian Ember

- **Surfaces:** Void `#050403`, Obsidian `#080605`, Surface `#0F0C0A`, Elevated `#16110E`, translucent glass cards with specular top rims (`inset 0 1px 0 rgba(255,255,255,0.1)`).
- **Accent:** Single molten-ember ramp (`#FF7828` → `#D94F14`) used for CTAs, horizon light blooms, active states, and illuminated open FAQ borders.
- **Typography:** `Plus Jakarta Sans` (display, optical tight tracking `-0.038em`), `Inter` (body), `JetBrains Mono` (code & `tabular-nums` metrics).
- **Motion & Materials:** Apple fluid-interface discipline — instant `:active` press (`scale(0.97)`), custom `--ease-out` / `--ease-sheet` / `--ease-spring` curves, translucent `backdrop-filter` chrome, dimmed/recessed workspace when modal opens, and full support for `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.

## Rebuild command

Edit tokens and shared classes in `tailwind.config.js` and `nexus-input.css`, then regenerate `tailwind.css`:

```bash
npx --yes tailwindcss@3.4.17 --input nexus-input.css --config tailwind.config.js --output tailwind.css --minify
```

## Interactivity contracts

- **Navbar & mobile drawer:** `data-navbar`, `data-nav-toggle`, `data-mobile-menu` (`aria-expanded`).
- **Accordion:** `data-accordion`, `data-accordion-item`, `data-single-open`, `data-accordion-trigger`, `data-accordion-chevron` (`.is-open` illuminates copper border).
- **Billing toggle:** `data-billing` switches `[data-price]` between `data-monthly` and `data-yearly`.
- **Dashboard modal sheet:** `data-open-modal`, `data-close-modal`, Escape & scrim dismiss, background `.nx-workspace-shell` recesses smoothly.
- **Scroll reveal:** `.nx-js [data-reveal]` reveals via `IntersectionObserver` (visible by default without JS).

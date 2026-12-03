# AGENTS.md — Vanilla Starter Kit

Guidance for an AI coding agent installing and adapting `vanilla-starter`.

## What this kit is

A 11-section Vanilla HTML/CSS/JS marketing landing page bundle (`navbar-simple`, `hero-minimal`, `logo-cloud`, `feature-grid`, `stats-grid`, `testimonials-cards`, `pricing-simple`, `faq-accordion`, `cta-newsletter`, `contact-form`, `footer-multi-column`). Each section is self-contained with scoped CSS and vanilla JS.

## Rebranding order

1. **Extract shared design tokens first:** Collect the `--ds-*` CSS custom properties (colors, typography, spacing, radii) into a single `:root` block in your page stylesheet so all 11 sections share one palette and font stack.
2. **Compose the page shell:** Place `navbar-simple` in `<header>`, wrap the landing sections inside `<main>` in conversion order (hero → logos → features → stats → testimonials → pricing → faq → cta → contact), and place `footer-multi-column` in `<footer>`.
3. **Wire section IDs:** Add matching `id` attributes (`#features`, `#pricing`, `#faq`, `#contact`) on `<section>` elements and point navbar/footer links to them.
4. **Replace copy and media:** Swap placeholder brand names, pricing numbers, testimonials, and contact form endpoints.

## Shared files & contracts

- Each installed resource lives under `./devsnips/vanilla/sections/<family>/<variant>/`.
- Keep each section's scoped CSS class prefixes intact unless you are deliberately consolidating styles into one stylesheet.
- Interactive sections (`navbar-simple` mobile drawer, `faq-accordion` disclosure toggles, `cta-newsletter` / `contact-form` validation) rely on their `data-*` attributes and `addEventListener` wiring.

## Do not break

- **ARIA & keyboard navigation:** Preserve `aria-expanded`, `aria-controls`, `aria-label`, and `<button>` semantics on navbar toggles and FAQ accordions.
- **Reduced motion:** Keep `@media (prefers-reduced-motion: reduce)` rules intact; never force continuous animations when reduced motion is requested.
- **Design tokens:** Prefer overriding `--ds-*` custom properties over hardcoding hex values inside individual rules.
- **Zero-dependency posture:** Do not introduce Tailwind, React, or a bundler unless the user explicitly asks to migrate stacks.

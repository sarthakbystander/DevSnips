# AGENTS.md — Tailwind Starter Kit

Guidance for an AI coding agent installing and adapting `tailwind-starter`.

## What this kit is

An 11-resource Tailwind CSS SaaS landing page bundle sharing the `vercel` design direction (`Navbar/vercel`, `hero-landing/vercel`, `Logos/vercel`, `feature-grid/vercel`, `Stats/vercel`, `Testimonials/vercel`, `pricing-table/vercel`, `FAQ/vercel`, `Newsletter/vercel`, `Contact/vercel`, `Footer/vercel`).

## Rebranding order

1. **Unify the Tailwind theme:** Ensure your project's `tailwind.config` (or CDN config) defines consistent `fontFamily`, neutral surface/border tokens, and primary accent color before editing individual sections.
2. **Assemble the page structure:** Mount `Navbar/vercel` in `<header>`, stack the sections inside `<main>` (hero → logos → feature-grid → stats → testimonials → pricing-table → faq → newsletter → contact), and mount `Footer/vercel` in `<footer>`.
3. **Align navigation & anchors:** Connect navbar/footer links to `#features`, `#pricing`, `#faq`, and `#contact`, and deduplicate any repeated container max-width wrappers.
4. **Replace content:** Swap placeholder copy, SVG logos, pricing numbers, and form actions.

## Shared files & contracts

- Installed resources live under `./devsnips/tailwind/components/...` and `./devsnips/tailwind/sections/...`.
- Each resource ships `code.html` (focused markup + any scoped `<script>` using `addEventListener`).
- Interactive controls (mobile nav menu, FAQ accordion, billing toggle if present) use scoped `addEventListener` handlers — never inline `on*=` attributes.

## Do not break

- **ARIA & focus rings:** Preserve `aria-expanded`, `aria-controls`, `focus-visible:` utilities, and semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
- **Reduced motion:** Respect `motion-reduce:` / `prefers-reduced-motion` on transitions and reveal animations.
- **No inline event handlers:** Keep all JS event wiring in scoped `<script>` blocks via `addEventListener`.
- **Responsive container widths:** Keep `max-w-*` and horizontal padding consistent across sections so vertical alignment stays crisp.

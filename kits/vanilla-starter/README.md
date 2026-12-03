# Vanilla Starter Kit

A complete, zero-dependency marketing and landing page starting point built with 11 Vanilla HTML/CSS/JS sections from DevSnips.

## Who it is for

Developers and AI coding agents building a fast, static, or framework-free product or company landing page who want clean, accessible HTML/CSS/JS sections without npm build tooling.

## Included resources (11)

- **Layout**
  - `Vanilla/Sections/Navigation/navbar-simple`
  - `Vanilla/Sections/Footer/footer-multi-column`
- **Hero & proof**
  - `Vanilla/Sections/Hero/hero-minimal`
  - `Vanilla/Sections/Logos/logo-cloud`
  - `Vanilla/Sections/Features/feature-grid`
  - `Vanilla/Sections/Statistics/stats-grid`
  - `Vanilla/Sections/Testimonials/testimonials-cards`
- **Convert**
  - `Vanilla/Sections/Pricing/pricing-simple`
  - `Vanilla/Sections/FAQ/faq-accordion`
  - `Vanilla/Sections/CTA/cta-newsletter`
- **Contact**
  - `Vanilla/Sections/Contact/contact-form`

## Install

### Via DevSnips CLI

```bash
npx devsnips add kit vanilla-starter
```

Preview the install plan without writing files:

```bash
npx devsnips add kit vanilla-starter --dry-run
```

### Via Release Zip

Download `vanilla-starter.zip` from the [`kits` GitHub Release](https://github.com/sarthakbystander/DevSnips/releases/tag/kits). Each archive contains `INSTALL.md`, `manifest.json`, and all 11 resources under `resources/`.

## What to change first

1. **Brand & palette:** Update the `--ds-*` CSS custom properties (primary accent, surface, text, border) in a shared stylesheet or at `:root` so every section inherits your brand tokens.
2. **Navigation & footer links:** Align anchor hrefs (`#features`, `#pricing`, `#faq`, `#contact`) across `navbar-simple` and `footer-multi-column`.
3. **Copy & proof:** Replace placeholder headlines, company logos, stats, and testimonials with your real product data.

## License

MIT — free for personal and commercial use. See [LICENSE](../../LICENSE).

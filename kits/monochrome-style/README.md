# Monochrome Style Kit

A 10-section Tailwind CSS **style kit** that packages every `monochrome` section in DevSnips so an entire website shares one high-contrast, black-and-white visual language.

## Who it is for

Teams and AI coding agents who want a unified visual system across marketing, editorial, company, and utility pages (including 404) without manually matching styles across disparate components.

## Included resources (10)

- **Proof & metrics**
  - `Tailwind/Sections/Logos/monochrome`
  - `Tailwind/Sections/Stats/monochrome`
  - `Tailwind/Sections/Testimonials/monochrome`
- **Editorial & company**
  - `Tailwind/Sections/Blog/monochrome`
  - `Tailwind/Sections/Team/monochrome`
  - `Tailwind/Sections/FAQ/monochrome`
- **Convert & contact**
  - `Tailwind/Sections/Newsletter/monochrome`
  - `Tailwind/Sections/Contact/monochrome`
- **Site chrome & utility**
  - `Tailwind/Sections/Footer/monochrome`
  - `Tailwind/Sections/404/monochrome`

## Install

### Via DevSnips CLI

```bash
npx devsnips add kit monochrome-style
```

Preview the install plan without writing files:

```bash
npx devsnips add kit monochrome-style --dry-run
```

### Via Release Zip

Download `monochrome-style.zip` from the [`kits` GitHub Release](https://github.com/sarthakbystander/DevSnips/releases/tag/kits). Each archive contains `INSTALL.md`, `manifest.json`, and all 10 resources under `resources/`.

## What to change first

1. **Accent & ink scale:** Keep the high-contrast monochrome neutral palette (`black`/`white`/`neutral-*`) intact, or swap the single accent color consistently across CTAs if your brand requires color.
2. **Typography:** Standardize your display and body fonts in `tailwind.config` so all 10 sections render with identical typographic hierarchy.
3. **Navigation & routing:** Pair with a matching monochrome navbar (for example `Tailwind/Components/Navbar/minimal`) and wire `Footer/monochrome` + `404/monochrome` links to your site routes.

## License

MIT — free for personal and commercial use. See [LICENSE](../../LICENSE).

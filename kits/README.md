# DevSnips Kits

**Kits** are curated, installable bundles that reference existing `library/` resources by canonical ID and package them around a single outcome.

- **Zero duplication:** Kits never copy or own resource source files inside the repository. `kit.json` references canonical IDs from `snippets-index.json`.
- **MIT & free only:** Every kit in this repository is `tier: "free"` and `license: "MIT"`.
- **Two ways to consume:**
  - CLI: `npx devsnips add kit <slug>`
  - Offline / release zip: download `<slug>.zip` from the [`kits` GitHub Release](https://github.com/sarthakbystander/DevSnips/releases/tag/kits).

## Available Kits

| Kit | Slug | Technology | Outcome |
|---|---|---|---|
| [Vanilla Starter Kit](vanilla-starter/README.md) | `vanilla-starter` | `vanilla` | Ship a complete, dependency-free marketing landing page with 11 cohesive Vanilla HTML/CSS/JS sections. |
| [Tailwind Starter Kit](tailwind-starter/README.md) | `tailwind-starter` | `tailwind` | Ship a complete Vercel-inspired SaaS marketing landing page with 11 cohesive Tailwind CSS sections. |
| [Monochrome Style Kit](monochrome-style/README.md) | `monochrome-style` | `tailwind` | Ship a cohesive multi-section site using 10 Tailwind sections that share one high-contrast monochrome visual language. |
| [Mailient Reports Kit](mailient-reports/README.md) | `mailient-reports` | `vanilla` | Ship 6 email and print-ready HTML/PDF report templates styled around Mailient's minimal high-contrast visual language. |

## Documentation

- [Kits Overview](../docs/kits/overview.md)
- [Authoring a Kit](../docs/kits/authoring.md)
- [Kit Manifest Schema](_schema.json)

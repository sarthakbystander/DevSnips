# DevSnips

<p align="center">
  <strong>Source-first UI for marketing sites.</strong><br>
  Landing pages · Product pages · Pricing · Launch pages · Agency sites · Campaign pages
</p>

<p align="center">
  Vanilla HTML/CSS/JS · Tailwind CSS · React<br>
  Free and open source. The CLI installs real source files you own.
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/sarthakbystander/DevSnips/actions/workflows/ci.yml/badge.svg)](https://github.com/sarthakbystander/DevSnips/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/sarthakbystander/DevSnips?style=social)](https://github.com/sarthakbystander/DevSnips)
[![npm](https://img.shields.io/npm/v/devsnips)](https://www.npmjs.com/package/devsnips)

<p align="center">
  <img src="https://devsnips.site/og-home.jpg" alt="DevSnips — marketing UI for landing pages, product pages, and campaign sites" width="100%">
</p>

<p align="center">
  <code>Navbar</code> → <code>Hero</code> → <code>Proof</code> → <code>Offer</code> → <code>Convert</code> → <code>Footer</code>
</p>

---

## Ship a page

```mermaid
flowchart LR
  A[Marketing brief] --> B[Pick a kit, template, or sections]
  B --> C[Install source]
  C --> D[Adapt copy and brand]
  D --> E[Ship the page]
```

```bash
npx devsnips add kit tailwind-starter
```

Or install one resource:

```bash
npx devsnips add Tailwind/Sections/Marketing/hero-landing/vercel
npx devsnips add React/Sections/Hero/minimal
npx devsnips add Vanilla/Sections/Hero/hero-minimal
```

Files land in `./devsnips/` as plain source. Requires Node.js 18+. [CLI docs](cli/README.md) · [Kits](docs/kits/overview.md)

---

## What's inside

| | |
|---|---|
| **Sections** | Heroes, features, pricing, testimonials, FAQs, CTAs, logos, contact, footers |
| **Templates** | Full marketing sites you can rebrand and ship |
| **Kits** | A complete landing page in one command |
| **Components** | Buttons, navbars, forms, and other pieces those pages use |

<p align="center">
  <a href="library/Tailwind/index.html">Tailwind</a> ·
  <a href="library/React/index.html">React</a> ·
  <a href="library/Vanilla/Sections/sections-index.html">Vanilla</a>
</p>

Featured templates:

- [AI SaaS Platform](library/Tailwind/Templates/ai-saas-platform/preview.html)
- [Northline Atelier](library/Tailwind/Templates/northline-atelier/preview.html)
- [Baseline Conference](library/Tailwind/Templates/baseline-conference/pages/index.html)
- [Agency](library/Vanilla/Templates/agency/preview.html)
- [Product Launch](library/Vanilla/Templates/product-launch/preview.html)
- [SPRAY Art School](library/React/Templates/spray-art-school/preview.html)

---

## How skills work

A skill is a short operating guide. The agent loads it, follows the steps, and checks the result.

```mermaid
flowchart TD
  A[You ask for a marketing page or a UI fix] --> B[Agent loads a DevSnips skill]
  B --> C{Which skill?}
  C -->|devsnips| D[Find, install, adapt, and verify a resource]
  C -->|design skill| E[Apply the checklist to the page]
  D --> F[Verified UI in your project]
  E --> F
```

```bash
npx skills add ./agents/skills/devsnips
```

| Skill | Use it when |
| --- | --- |
| [devsnips](agents/skills/devsnips/SKILL.md) | Find, install, and adapt a DevSnips resource |
| [match-reference](agents/skills/match-reference/SKILL.md) | Match a screenshot or reference page |
| [fix-overflow](agents/skills/fix-overflow/SKILL.md) | Fix clipped nav, overflow, or broken layout |
| [type-hierarchy](agents/skills/type-hierarchy/SKILL.md) | Fix heading order and type scale |
| [theme-pairs](agents/skills/theme-pairs/SKILL.md) | Fix light and dark theme pairing |
| [async-ui](agents/skills/async-ui/SKILL.md) | Keep async UI states correct |

Skills work without installing the library, CLI, or MCP server.

---

## How MCP works

MCP lets a coding agent search DevSnips, plan a page, read source, and load skills from inside the editor. The server is read-only. The agent still writes the files into your project.

```mermaid
flowchart LR
  A[Coding agent] --> B[DevSnips MCP]
  B --> C[Search the library]
  B --> D[Plan the page]
  B --> E[Read source]
  B --> F[Load a skill]
  C --> A
  D --> A
  E --> A
  F --> A
  A --> G[Your marketing site]
```

Cloud endpoint: `https://mcp.devsnips.site/mcp`

[MCP setup](docs/mcp/overview.md) · [Agent docs](docs/agents/overview.md)

---

## Docs

[Documentation](docs/index.md) · [What is DevSnips](docs/introduction/what-is-devsnips.md) · [Contributing](docs/CONTRIBUTING.md) · [AGENTS.md](AGENTS.md)

---

## License

MIT © [Sarthak Bystander](https://github.com/sarthakbystander)

If DevSnips helps you ship a marketing site, a star helps others find it.

[![Star this repo](https://img.shields.io/github/stars/sarthakbystander/DevSnips?style=for-the-badge&logo=github)](https://github.com/sarthakbystander/DevSnips)

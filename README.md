# DevSnips

<p align="center">
  <strong>Source-first Developer Tools UI.</strong><br>
  Command palettes · Docs &amp; sidebars · Data tables · Settings · Signature motion · App templates
</p>

<p align="center">
  Vanilla HTML/CSS/JS · Tailwind CSS · React<br>
  Free and open source (MIT). One canonical token system. The CLI installs real source files you own.
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/sarthakbystander/DevSnips/actions/workflows/ci.yml/badge.svg)](https://github.com/sarthakbystander/DevSnips/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/sarthakbystander/DevSnips?style=social)](https://github.com/sarthakbystander/DevSnips)
[![npm](https://img.shields.io/npm/v/devsnips)](https://www.npmjs.com/package/devsnips)

<p align="center">
  <img src="https://devsnips.site/og-home.jpg" alt="DevSnips — source-first developer tools UI in Tailwind, Vanilla, and React" width="100%">
</p>

<p align="center">
  <code>tokens.css</code> → <code>Components</code> → <code>Sections</code> → <code>Templates</code> → <code>Kits</code>
</p>

---

## Install &amp; browse

```mermaid
flowchart LR
  A[Product or dev-tools brief] --> B[Search snippets-index.json or catalog]
  B --> C[Install source via CLI]
  C --> D[Wire tokens.css / tokens.tailwind.css]
  D --> E[Ship dual-theme accessible UI]
```

```bash
npx devsnips add kit tailwind-starter
```

Or install one resource:

```bash
npx devsnips add Tailwind/Components/Input/fluid-search
npx devsnips add Vanilla/Components/Buttons/carbon-fluid-button
npx devsnips add React/Components/Transitions/corner-peel-compare
```

Files land in `./devsnips/` as plain source. Requires Node.js 18+. [Unified Catalog](index.html) · [Design Tokens](tokens.css) · [Tailwind v4 `@theme`](tokens.tailwind.css) · [CLI docs](cli/README.md) · [Kits](docs/kits/overview.md)

---

## What's inside

| | |
|---|---|
| **Components** | Dev-tools primitives (command palettes, sidebars, docs navbars, filterable/sortable tables, settings, forms, toasts) plus signature motion pieces (`fluid-search`, `carbon-fluid-button`, `pixel-prompt-button`, `dock-navigation`, `corner-peel-compare`, `border-spotlight-grid`, `glyph-matrix-reveal`, `perspective-glare-card`, `gooey-metaball-menu`) |
| **Sections** | AI-product, app-UI, developer, comparison, features, pricing, FAQ, and layout sections |
| **Templates** | Full application &amp; site starting points (`atlas-analytics`, `meridian`, `ai-saas-platform`, `baseline-conference`, `documentation-site`, `saas-dashboard`, `northwind-studio`, and more) |
| **Kits** | Curated multi-resource bundles installed in one command |
| **Tokens** | Shared zinc + cobalt design system in [tokens.css](tokens.css) and [tokens.tailwind.css](tokens.tailwind.css) with WCAG AA verified light/dark pairs |

Live inventory counts live in [snippets-index.json](snippets-index.json) (never hardcoded in docs).

<p align="center">
  <a href="library/Tailwind/index.html">Tailwind</a> ·
  <a href="library/React/index.html">React</a> ·
  <a href="library/Vanilla/Sections/sections-index.html">Vanilla</a>
</p>

Featured templates:

- [AI SaaS Platform](library/Tailwind/Templates/ai-saas-platform/preview.html)
- [Atlas Analytics](library/Tailwind/Templates/atlas-analytics/preview.html)
- [Meridian](library/Tailwind/Templates/meridian/preview.html)
- [Documentation Site](library/Vanilla/Templates/documentation-site/preview.html)
- [SaaS Dashboard](library/Vanilla/Templates/saas-dashboard/preview.html)
- [Northwind Studio](library/React/Templates/northwind-studio/preview.html)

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

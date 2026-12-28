# DevSnips Kits — Overview

**Kits** are curated, installable bundles that reference existing `library/` resources by canonical ID and package them around a single outcome (for example, a complete SaaS landing page or a unified visual style across an entire site).

## Core Principles

1. **Zero source duplication:** Kits never copy, move, or own resource source files inside the repository. Each `kits/<slug>/kit.json` references canonical IDs from `snippets-index.json`. The release pipeline packages the referenced `library/` files into `.zip` archives at release time.
2. **Free and MIT only:** This repository is MIT-licensed. Every kit in `kits/` must declare `"tier": "free"` and `"license": "MIT"`. Paid kits (`"tier": "pro"`) and their payloads are rejected by validation and do not belong in this repository.
3. **Deterministic builds:** Kit release archives are built with fixed timestamps, sorted entries, and a generated `manifest.json` containing SHA-256 digests for every included file.

## Available Kits

| Kit | Slug | Stack | Resources | Outcome |
|---|---|---|---|---|
| [Vanilla Starter Kit](../../kits/vanilla-starter/README.md) | `vanilla-starter` | `vanilla` | 11 | Zero-dependency marketing landing page |
| [Tailwind Starter Kit](../../kits/tailwind-starter/README.md) | `tailwind-starter` | `tailwind` | 11 | Vercel-inspired SaaS marketing landing page |
| [Monochrome Style Kit](../../kits/monochrome-style/README.md) | `monochrome-style` | `tailwind` | 10 | Cohesive multi-section monochrome site |
| [Mailient Reports Kit](../../kits/mailient-reports/README.md) | `mailient-reports` | `vanilla` | 6 | Email and print-ready HTML/PDF report templates |

## How to Consume a Kit

### Option 1: DevSnips CLI

Install all resources of a kit into `./devsnips/` using the standard CLI:

```bash
npx devsnips add kit vanilla-starter
```

Preview the group/resource install plan without writing files:

```bash
npx devsnips add kit vanilla-starter --dry-run
```

Overwrite existing files if you are re-syncing a kit:

```bash
npx devsnips add kit vanilla-starter --force
```

The CLI resolves `<slug>` against [`kits-index.json`](../../kits-index.json), prints the group/resource plan, and installs each referenced resource through the standard per-resource installer (updating `./devsnips/config.json`).

### Option 2: Release Zip Archive

Every kit is published as a deterministic `<slug>.zip` on the stable [`kits` GitHub Release](https://github.com/sarthakbystander/DevSnips/releases/tag/kits):

- `https://github.com/sarthakbystander/DevSnips/releases/download/kits/vanilla-starter.zip`
- `https://github.com/sarthakbystander/DevSnips/releases/download/kits/tailwind-starter.zip`
- `https://github.com/sarthakbystander/DevSnips/releases/download/kits/monochrome-style.zip`
- `https://github.com/sarthakbystander/DevSnips/releases/download/kits/mailient-reports.zip`

Each archive unpacks to `<slug>-v<version>/` and includes `kit.json`, `README.md`, `AGENTS.md`, `INSTALL.md`, `manifest.json`, and `resources/<canonical-id>/...`. An `all-kits.zip` archive and `SHA256SUMS.txt` are also published on the same release for offline and agent use.

## Further Reading

- [Authoring a Kit](authoring.md)
- [Kit Manifest Schema](../../kits/_schema.json)
- [Machine-readable System Overview](../machine-readable/overview.md)

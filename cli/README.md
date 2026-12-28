# DevSnips CLI

Install UI components from the [DevSnips](https://github.com/sarthakbystander/DevSnips) library into your project.

## Requirements

- Node.js >= 18

## Usage

```bash
npx devsnips add <path>
npx devsnips add kit <slug>
npx devsnips init
```

### Examples

```bash
npx devsnips add Tailwind/Sections/AI-Product/agent-workflow/vercel
npx devsnips add React/Components/Buttons/solid-button
npx devsnips add Vanilla/Components/Buttons/split-button
npx devsnips add kit vanilla-starter
npx devsnips init
```

Paths match the repository layout under `Tailwind/`, `React/`, or `Vanilla/`.

### Install a kit

Kits are curated, installable bundles that reference several library resources around a single outcome:

```bash
npx devsnips add kit vanilla-starter
npx devsnips add kit vanilla-starter --dry-run
npx devsnips add kit vanilla-starter --force
```

| Slug | What you get |
|------|--------------|
| `vanilla-starter` | 11 Vanilla HTML/CSS/JS sections — a zero-dependency marketing landing page |
| `tailwind-starter` | 11 Tailwind sections — a Vercel-inspired SaaS landing page |
| `monochrome-style` | 10 Tailwind sections sharing one high-contrast monochrome visual language |
| `mailient-reports` | 6 Vanilla email and print-ready HTML/PDF report templates |

The CLI resolves the slug against `kits-index.json`, prints the kit's group/resource install plan, and installs every referenced resource through the same installer used by `add <path>` (so `config.json` is updated as usual).

### Destination layout

Components, sections, and templates are installed under:

```
./devsnips/<tech>/<category>/<family>/<variant>/
```

where `<tech>` is one of `tailwind`, `react`, or `vanilla`.

Example:

| Input | Output |
|-------|--------|
| `Tailwind/Sections/AI-Product/agent-workflow/vercel` | `./devsnips/tailwind/sections/ai-product/agent-workflow/vercel/` |

The leading technology segment is stripped and normalized so it appears only once; remaining segments are lowercased for a consistent on-disk layout.

### Project context

DevSnips maintains project context inside:

```text
./devsnips/
├── AGENTS.md
├── config.json
└── <installed resources>
```

- `AGENTS.md` provides project-wide instructions for AI coding agents working with DevSnips resources.
- `config.json` stores machine-readable DevSnips project state and installed resources.

The context is initialized automatically the first time `add` is used, or manually with:

```bash
npx devsnips init
```

Existing `AGENTS.md` files are never overwritten by the CLI. You may edit this file to add project-specific instructions.

`config.json` is machine-readable and CLI-managed. After each successful installation the CLI records the installed resource at its canonical registry path:

```json
{
  "version": 1,
  "project": {},
  "resources": [
    {
      "path": "Vanilla/Components/Buttons/split-button",
      "technology": "Vanilla HTML/CSS/JS",
      "installedAt": "2026-09-11T23:26:00.000Z"
    }
  ]
}
```

`resources` tracks components, sections, and templates alike using one record type, so any resolvable registry entry is recorded correctly. The CLI never fabricates project/framework information it cannot know, and a malformed `config.json` fails safely instead of being replaced.

### Help and version

```bash
npx devsnips --help
npx devsnips --version
```

## Notes

- Any registry entry can be installed: components, sections, or templates
- `add kit <slug>` installs every resource a kit references, in the kit's group order
- Source files (`code.html`, `code.jsx`, `code.tsx`, `pages/*.html`, etc.) are installed.
- `README.md` is installed when present.
- `AGENTS.md` is installed when present in the resource directory (this is separate from the project-level `devsnips/AGENTS.md`).
- `metadata.json` and `preview.html` are skipped.
- Existing files are not overwritten — pass `--force` to overwrite them, or remove them first to reinstall.
- `--dry-run` resolves and reports what would be written (per resource and per kit) without touching disk.
- All writes are confined to the `./devsnips` directory under the current working directory.
- The `devsnips/config.json` file is updated automatically after each successful installation.
- The `devsnips/AGENTS.md` file is created only once and never overwritten.

## License

MIT — same as the DevSnips repository.

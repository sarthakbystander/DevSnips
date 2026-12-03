# Mailient Reports Kit

A 6-template Vanilla HTML report pack styled around Mailient's minimal, high-contrast visual language, plus integration notes and TypeScript payload contracts.

## Who it is for

Developers and AI coding agents building email briefings, SEO digests, and print-ready HTML/PDF analytics or agent-activity reports without frontend framework dependencies.

## Included resources (6)

- **Email reports**
  - `Vanilla/Templates/Mailient/arcus-executive-briefing`
  - `Vanilla/Templates/Mailient/weekly-seo-report`
- **Canvas & PDF reports**
  - `Vanilla/Templates/Mailient/interactive-canvas-report`
  - `Vanilla/Templates/Mailient/analytics-summary`
  - `Vanilla/Templates/Mailient/agent-activity-report`
  - `Vanilla/Templates/Mailient/action-plan-report`

## Included extras

- `extras/MAILIENT-INTEGRATION.md` — payload binding and adapter notes
- `extras/contracts/mailient-types.ts` — TypeScript payload contracts
- `extras/contracts/design-tokens.md` — shared color, border, and typography tokens

## Install

### Via DevSnips CLI

```bash
npx devsnips add kit mailient-reports
```

Preview the install plan without writing files:

```bash
npx devsnips add kit mailient-reports --dry-run
```

### Via Release Zip

Download `mailient-reports.zip` from the [`kits` GitHub Release](https://github.com/sarthakbystander/DevSnips/releases/tag/kits). Each archive contains `INSTALL.md`, `manifest.json`, all 6 templates under `resources/`, and the integration docs/contracts under `extras/`.

## What to change first

1. **Bind payload placeholders:** Map your backend/renderer data to the Handlebars-style placeholders (`{{...}}`) in each template's `code.html`.
2. **Sanitize HTML slots:** Ensure `{{reportHtml}}` / `{{markdownHtml}}` only receive sanitized HTML from your trusted Markdown renderer.
3. **Brand tokens:** Adjust the `#0A0A0A` / `#FFFFFF` / `#FAFAFA` / `#E2E2E2` tokens if adapting for a different brand.

## License

MIT — free for personal and commercial use. See [LICENSE](../../LICENSE).

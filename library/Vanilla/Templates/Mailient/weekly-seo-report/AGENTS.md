# AGENTS.md — Mailient Weekly SEO Report

Guidance for an AI coding agent adapting this email report template.

## What this template is

A Vanilla HTML email report shell mapped to `SeoReport` / `buildSeoEmail`. Uses presentation tables, inline styles, hidden preheader text, dark-mode support, and mobile media queries for full-width stat-card stacking.

## File layout

- `code.html` — integration template with Handlebars-style placeholders.
- `preview.html` — standalone browser preview with sample data.
- `metadata.json` — resource metadata.
- `README.md` — usage and placeholder documentation.

## Safe modification rules

- Keep `code.html` table-based with inline CSS for email-client compatibility.
- Preserve `@media` mobile stacking rules and `[data-ogsc]` Outlook dark-mode selectors.
- Keep `th scope="col"` on data tables and `aria-hidden="true"` on decorative dividers.

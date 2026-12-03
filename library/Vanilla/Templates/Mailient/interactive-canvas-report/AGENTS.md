# AGENTS.md — Mailient Interactive Canvas Report

Guidance for an AI coding agent adapting this canvas report template.

## What this template is

A responsive, print-ready Vanilla HTML/CSS report shell for `CanvasData`, featuring CSS-variable light/dark theming (`color-scheme: light dark`) and hardened `@media print` rules for PDF export.

## File layout

- `code.html` — integration template with placeholders.
- `preview.html` — standalone browser preview with sample data.
- `metadata.json` — resource metadata.
- `README.md` — usage and placeholder documentation.

## Safe modification rules

- Customize colors via the CSS custom properties at `:root` rather than hardcoding values.
- Preserve `@media print` rules (forced light theme, heading/list/code page-break protection).
- Insert only sanitized HTML into markdown/report HTML slots.
- Keep `focus-visible` link outlines and semantic heading hierarchy intact.

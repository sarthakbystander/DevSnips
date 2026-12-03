# AGENTS.md — Mailient Arcus Executive Briefing

Guidance for an AI coding agent adapting this email report template.

## What this template is

A Vanilla HTML email report shell for Mailient Arcus scheduled-agent briefings (`buildReportHtml`). Designed for email-client compatibility with presentation tables, inline styles, hidden preheader text, dark-mode media/Outlook queries, and a VML bulletproof CTA button.

## File layout

- `code.html` — integration template with Handlebars-style placeholders (`{{agentName}}`, `{{date}}`, `{{preheader}}`, `{{outcome}}`, `{{reportHtml}}`, `{{ctaUrl}}`, `{{ctaLabel}}`, `{{footerNote}}`).
- `preview.html` — standalone browser preview with sample data.
- `metadata.json` — resource metadata.
- `README.md` — usage and placeholder documentation.

## Safe modification rules

- Keep `code.html` table-based with inline CSS for email-client rendering (Gmail, Apple Mail, Outlook).
- Preserve the VML conditional comments (`<!--[if mso]>`) around the CTA button.
- Insert only sanitized HTML into `{{reportHtml}}`.
- Keep `aria-hidden="true"` on decorative separators and `scope="col"` on table headers.

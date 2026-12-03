# AGENTS.md — Mailient Reports Kit

Guidance for an AI coding agent installing and adapting `mailient-reports`.

## What this kit is

A 6-template Vanilla HTML report bundle (`arcus-executive-briefing`, `weekly-seo-report`, `interactive-canvas-report`, `analytics-summary`, `agent-activity-report`, `action-plan-report`) plus integration contracts under `extras/`.

## Rebranding & integration order

1. **Review contracts first:** Read `extras/MAILIENT-INTEGRATION.md` and `extras/contracts/mailient-types.ts` before modifying template placeholders.
2. **Keep email and canvas rendering separate:**
   - **Email templates** (`arcus-executive-briefing`, `weekly-seo-report`) must stay table-based with inline styles, hidden preheader text, `[data-ogsc]` dark-mode selectors, and `<!--[if mso]>` VML fallbacks.
   - **Canvas templates** (`interactive-canvas-report`, `analytics-summary`, `agent-activity-report`, `action-plan-report`) use CSS custom properties (`color-scheme: light dark`) and `@media print` PDF rules.
3. **Wire payload bindings:** Map your application data to the `{{...}}` placeholders in `code.html`.

## Do not break

- **Email compatibility:** Do not convert email templates to Flexbox/Grid or strip Outlook MSO/VML conditional comments.
- **Print/PDF hardening:** Do not remove `@media print` rules (forced light theme, page-break protection) from the Canvas templates.
- **Sanitization & accessibility:** Insert only sanitized HTML into `{{reportHtml}}`/`{{markdownHtml}}`, and preserve `th scope="col"`, `aria-hidden="true"` on decorative dividers, and `focus-visible` outlines.

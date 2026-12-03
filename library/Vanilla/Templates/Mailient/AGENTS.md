# AGENTS.md — Mailient Report Templates

Guidance for AI coding agents adapting the `Mailient` Vanilla HTML report templates (`arcus-executive-briefing`, `weekly-seo-report`, `interactive-canvas-report`, `analytics-summary`, `agent-activity-report`, `action-plan-report`).

## Visual language

All six templates share Mailient's minimal, high-contrast visual system: near-black `#0A0A0A` headers, white `#FFFFFF` surfaces, soft `#FAFAFA` / `#F4F4F5` page backgrounds, `#E2E2E2` hairline borders, and system UI typography.

## Email vs Canvas templates

- **Email (`arcus-executive-briefing`, `weekly-seo-report`):** Table-based markup with inline styles, hidden preheader text, Outlook MSO/VML fallbacks, and dark-mode support (`prefers-color-scheme` + `[data-ogsc]`). Keep inline styles and presentation tables intact.
- **Canvas (`interactive-canvas-report`, `analytics-summary`, `agent-activity-report`, `action-plan-report`):** Responsive HTML/CSS with `:root` CSS custom properties (`color-scheme: light dark`) and hardened `@media print` rules for PDF export.

## Safe modification rules

- Keep placeholder tokens (`{{...}}`) in `code.html` aligned with the Mailient payload contracts.
- Insert only sanitized HTML into `{{reportHtml}}` / `{{markdownHtml}}` slots.
- Preserve semantic `th scope="col"` headers, `aria-hidden="true"` on decorative separators, and `focus-visible` outlines.

# Mailient Weekly Seo Report

Weekly Google Search Console email following the documented SeoReport contract and six required sections. Uses a centered 560px Mailient-style white report surface on a soft gray canvas, with compact metric panels and quiet dividers.

## Files

- `code.html` — Mailient-styled HTML source with documented adapter placeholders.
- `preview.html` — standalone browser preview with fictional sample content.
- `metadata.json` — DevSnips template metadata.

## Visual treatment

Near-black `#0A0A0A` header, white `#FFFFFF` report surface, soft `#F4F4F5` / `#FAFAFA` background, thin `#E2E2E2` borders, compact labels, and system UI typography. Email templates use inline styles and presentation tables; Canvas templates include responsive and print styles.

## What changed in this revision

- Stat cards now stack to full width under 480px instead of squeezing into three tiny columns.
- Hidden preheader text (`{{preheader}}`) added; falls back safely when not supplied.
- Dark-mode styles for Apple Mail via `prefers-color-scheme` and Outlook mobile via `[data-ogsc]` overrides.
- Data tables are now real tables: `th scope="col"`, `nowrap` numeric columns, word-break on URLs.
- Outlook MSO fallbacks: Arial font stack, 96 DPI setting, forced table collapse.
- A11y: decorative footer separator marked `aria-hidden`, standardized weights (700/600).

## Compatibility

This is a presentation template, not a public Mailient plugin or loader implementation. Keep data selection and calculations in Mailient. Escape all text fields and URLs, and insert only sanitized HTML from Mailient's trusted Markdown renderer into triple-brace placeholders.

## Preview

Open `preview.html` in a browser. All displayed values are fictional.

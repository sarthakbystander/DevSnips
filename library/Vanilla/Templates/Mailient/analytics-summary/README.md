# Mailient Analytics Summary

Proposed analysis presentation variant using CanvasData type analysis. It uses the same Mailient Canvas design language; all metrics and findings remain in the Markdown body rather than a new analytics schema.

## Files

- `code.html` — Mailient-styled HTML source with documented adapter placeholders.
- `preview.html` — standalone browser preview with fictional sample content.
- `metadata.json` — DevSnips template metadata.

## Visual treatment

Near-black `#0A0A0A` header, white `#FFFFFF` report surface, soft `#F4F4F5` / `#FAFAFA` background, thin `#E2E2E2` borders, compact labels, and system UI typography. Email templates use inline styles and presentation tables; Canvas templates include responsive and print styles.

## What changed in this revision

- Full light/dark theming driven by CSS variables, declared with `color-scheme: light dark`.
- Print/PDF hardening: forced light theme, heading page-break protection, orphan/widow control, tables kept splittable, code blocks and list rows kept intact.
- Markdown payload polish: inline `code` styling, `hr` treatment, image scaling, link focus outlines.
- Typography normalization: invalid fractional weights (720/750/650) replaced with 700/600.

## Compatibility

This is a presentation template, not a public Mailient plugin or loader implementation. Keep data selection and calculations in Mailient. Escape all text fields and URLs, and insert only sanitized HTML from Mailient's trusted Markdown renderer into triple-brace placeholders.

## Preview

Open `preview.html` in a browser. All displayed values are fictional.

# Mailient Arcus Executive Briefing

Email shell for Arcus scheduled-agent briefings. Uses the Mailient black-header / white-panel / soft-gray EmailUI treatment. Builder inputs are agentName, date, reportMarkdown, and optional hasPending; the DevSnips shell receives the extracted outcome and trusted rendered reportHtml.

## Files

- `code.html` — Mailient-styled HTML source with documented adapter placeholders.
- `preview.html` — standalone browser preview with fictional sample content.
- `metadata.json` — DevSnips template metadata.

## Visual treatment

Near-black `#0A0A0A` header, white `#FFFFFF` report surface, soft `#F4F4F5` / `#FAFAFA` background, thin `#E2E2E2` borders, compact labels, and system UI typography. Email templates use inline styles and presentation tables; Canvas templates include responsive and print styles.

## What changed in this revision

- Callback-safe CTA: Outlook Desktop now renders a real VML rounded button; other clients keep the styled anchor.
- Hidden preheader text (`{{preheader}}`) added from the head; falls back safely when not supplied.
- Dark-mode styles for Apple Mail via `prefers-color-scheme` and Outlook mobile via `[data-ogsc]` overrides.
- Mobile media queries: tighter padding, larger title scale under 520px.
- Outlook MSO fallbacks: Arial font stack, 96 DPI setting, forced table collapse.
- A11y: decorative separators marked `aria-hidden`, standardized weights (700/600) for predictable cross-client rendering.

## Compatibility

This is a presentation template, not a public Mailient plugin or loader implementation. Keep data selection and calculations in Mailient. Escape all text fields and URLs, and insert only sanitized HTML from Mailient's trusted Markdown renderer into triple-brace placeholders.

## Preview

Open `preview.html` in a browser. All displayed values are fictional.

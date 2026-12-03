# Mailient integration notes

> **Revision 2 (current pack):** all six sources were rebuilt with dark-mode awareness, email-client hardening (preheaders, MSO/VML fallbacks, mobile stacking) for the two email shells, and print/PDF page-break hardening for the four canvas shells. Details are inline per section below and in each template's `README.md`.

## Visual system

All six templates have been restyled to mirror the Mailient visual language documented by the official site and the supplied `EmailUI` / Canvas screenshots:

- Near-black `#0A0A0A` header surfaces.
- White report surfaces on soft `#F4F4F5` / `#FAFAFA` backgrounds.
- `#E2E2E2` borders, quiet gray gradients, and restrained panel treatments.
- System UI font stack, compact uppercase eyebrow labels, clear title hierarchy, and generous but controlled spacing.
- Table-based email layout with inline styles; responsive, print-aware Canvas layout.

The email builder screenshots specifically call for a 560px centered SEO email card, white panels, soft gray page background, and `EmailUI.shell`, `EmailUI.panel`, and `EmailUI.row` patterns for Arcus. The Canvas export screenshot uses a system font stack, a 720px maximum content width, and clear heading/body scales. The HTML templates reproduce those presentation conventions as standalone DevSnips sources; they do not import Mailient's private `EmailUI` module.

## 1. Arcus Executive Briefing

The documented Mailient builder signature is:

```ts
buildReportHtml(agentName: string, date: string, reportMarkdown: string, hasPending = false): string
```

The first Markdown line is a one-line outcome (not a heading); it becomes the email subject and Slack header. The remaining body uses these exact H2 sections, in order:

1. `What I checked`
2. `What I handled`
3. `Holding for your approval`
4. `Needs your decision`
5. `The rest is noise`

The standalone DevSnips shell uses `outcome`, `agentName`, `date`, trusted rendered `reportHtml`, `hasPending`, `ctaUrl`, `ctaLabel`, `footerNote`, and an optional `preheader` (hidden inbox preview text; if not supplied, substitute the one-line outcome). Map these from the output of Mailient's existing Markdown processing/builder; do not change the public `buildReportHtml` input signature just to match template placeholders. Set the email subject, Slack header, and preheader to the first-line outcome. Preserve the conditional approval banner and use Mailient's actual dashboard URL when wiring the CTA (escape `&` as `&amp;` in the `href`).

**Revision 2 shell upgrades**: buried preheader with a whitespace-padding trick, dark-mode styles under `@media (prefers-color-scheme: dark)` plus `[data-ogsc]` overrides for Outlook mobile, `<!--[if mso]>` font/DPI/table fallbacks, a VML `v:roundrect` bulletproof CTA for Outlook Desktop, and mobile media queries. If Mailient's `EmailUI.button()` already emits a bulletproof button, wire the real URL into both the VML block and the anchor. Note: dark styling only applies where the client supports it (Apple Mail, newer Outlook apps); Gmail's app applies its own automatic inversion and ignores these rules.

## 2. Weekly Search Console SEO Report

The template follows the `SeoReport` contract and exact section order:

1. `Lost ground` — `dropped`
2. `One push from the first page` — `strikingDistance`
3. `Seen, not clicked` — `ctrProblems`
4. `Gained ground` — `grew`
5. `Pages nobody saw` — `invisiblePages`
6. `The week` — totals compared with `previousWindow`

The screenshots identify `strikingDistance` as positions 5–20 and `ctrProblems` as high impressions with CTR below 1%. The template does not reclassify or recalculate these collections; it renders the values Mailient supplies. Its display token `ctrDisplay` is an adapter-formatted string derived from the numeric `Opportunity.ctr`; choose a consistent percent format in Mailient rather than assuming the raw number's scale here. An optional `preheader` token fills the hidden inbox preview text; if omitted, substitute a short summary of the strongest movement (for example, "Clicks up 8% — two queries nearly on page one").

**Revision 2 shell upgrades**: hidden preheader, dark-mode styles (`prefers-color-scheme` + `[data-ogsc]`), `<!--[if mso]>` font/DPI/table fallbacks, and media queries that stack the three metric cards full-width below 480px. The movement/totals tables are now semantic (`th scope="col"`, `nowrap` numerics, `word-break` on URLs). The layout remains a 560px centered card per the documented shell.

## 3. Interactive Canvas Report

The template follows `CanvasData`: `type`, `title`, `markdown`, and optional `draftMeta` (`to`, `subject`, `threadId`). Allowed types are `report`, `analysis`, `notes`, `action_plan`, and `email_draft`. It expects Mailient to convert Markdown to trusted HTML as `markdownHtml`. `subtitle` is an optional adapter presentation value, not a documented `CanvasData` field. The interactive-canvas shell also accepts an optional `createdAt` string for the eyebrow row. The document includes responsive styling, `prefers-color-scheme` dark theming, and forced-light print CSS — dark-mode output can exist, but printing always produces a light document.

**Revision 2 canvas upgrades (applies to all four canvas shells)**: variables-based light/dark themes, print-only page-break protection (`h2/h3 { break-after: avoid }`, `orphans/widows: 3`, `break-inside: avoid` on rows, quotes and code blocks), styled inline `code` from markdown payloads, image scaling, `:focus-visible` link outlines, and normalized font weights. The print block re-declares the light variable set last, so printing in a dark-mode browser still yields a paper-friendly light document.

## Email and security requirements

- Escape all text substitutions and validate URL substitutions.
- Only insert `reportHtml` / `markdownHtml` from Mailient's trusted Markdown renderer. Never pass raw untrusted content into triple-brace HTML slots.
- The `{{...}}` / `{{#each}}` syntax is a Handlebars-style placeholder convention for this pack, not evidence that Mailient currently runs Handlebars. Implement the small adapter in Mailient's builder or translate the tokens to its existing rendering approach.
- Keep the email layouts table-based with inline styles for Gmail, Outlook, and Apple Mail compatibility.
- Test delivered messages in real email clients. Browser previews do not prove email-client rendering.

## 4. Proposed Canvas variants

The pack includes three design variants built on the existing `CanvasData` union:

- `analytics-summary` uses `type: analysis`; metrics and findings live in the Markdown body. No new numeric analytics interface is assumed.
- `agent-activity-report` uses `type: report`; activity sections are Markdown conventions. There is no new event schema.
- `action-plan-report` uses `type: action_plan`; priorities and checkpoints are Markdown content. There is no new task schema.

These are presentation variants, not existing dedicated Mailient report builders.

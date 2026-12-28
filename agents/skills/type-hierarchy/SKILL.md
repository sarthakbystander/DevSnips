---
name: type-hierarchy
description: "Improve heading hierarchy, reading rhythm, line length and wrapping in text-heavy screens, cards and dashboards while preserving the existing font system."
license: MIT
---

# Type hierarchy

Read the page at its intended size. Identify what a reader should see first, what they compare and what they can skip. Inspect the loaded font, weight, line height, width and margins for one example of each role. A fallback font or synthetic bold can explain several apparent spacing defects.

## Make one hierarchy decision at a time

- If headings and labels compete, choose a single dominant cue for the heading. Try reducing label emphasis or increasing the gap before a group before enlarging every title. Preserve the semantic heading outline.
- For dense prose, test a narrower reading column against the longest real paragraph. Around 60–75ch is a useful starting experiment for Latin prose. Keep diagrams and tables independently sized. Use unitless line height and inspect ascenders, accents and descenders.
- For cards, test the shortest and longest title side by side. Balance short headings when supported. Remove forced desktop line breaks on narrow layouts. Align repeated actions through the card layout instead of giving titles a fixed height.
- For changing numbers, use tabular figures if supported and align values by the edge readers compare. Check a negative value, a thousands separator and the widest unit. Keep labels and units legible.

## Verify the change

Compare identical content before and after the font loads, at a narrow width and with enlarged text. Inspect long names, translated labels and a two-line action. Preserve readable contrast for secondary information.

Show the changed roles and why they work. For example, if an invoice total and every row label were equally bold, keep the total strong, use regular labels and align amounts. Verify the largest total still fits. Avoid adding a new font dependency for a spacing issue.

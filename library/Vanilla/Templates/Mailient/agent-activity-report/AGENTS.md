# AGENTS.md — Mailient Agent Activity Report

Guidance for an AI coding agent adapting this canvas activity report template.

## What this template is

A responsive, print-ready Vanilla HTML/CSS activity report layout (`CanvasData` `report` variant) with CSS-variable light/dark theming and hardened print/PDF export rules.

## File layout

- `code.html` — integration template with placeholders.
- `preview.html` — standalone browser preview with sample data.
- `metadata.json` — resource metadata.
- `README.md` — usage and placeholder documentation.

## Safe modification rules

- Customize palette and surface tokens via CSS custom properties at `:root`.
- Preserve `@media print` rules for clean PDF pagination and forced light theme.
- Keep semantic landmarks, `focus-visible` outlines, and `aria-hidden="true"` on decorative elements.

# AGENTS.md — Mailient Action Plan Report

Guidance for an AI coding agent adapting this canvas action-plan template.

## What this template is

A responsive, print-ready Vanilla HTML/CSS action-plan layout (`CanvasData` `action_plan` variant) with CSS-variable light/dark theming and hardened print/PDF export rules.

## File layout

- `code.html` — integration template with placeholders.
- `preview.html` — standalone browser preview with sample data.
- `metadata.json` — resource metadata.
- `README.md` — usage and placeholder documentation.

## Safe modification rules

- Customize palette and surface tokens via CSS custom properties at `:root`.
- Preserve `@media print` rules for clean PDF pagination and forced light theme.
- Keep semantic list/table markup and `focus-visible` outlines intact.

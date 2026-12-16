---
name: devsnips-audit
description: "Use to audit a web interface for real defects: semantics, keyboard access, focus, contrast, forms, responsive breakpoints, loading/error/empty states, and motion safety. Works for humans and agents with or without AI. Trigger for 'audit this UI', 'check accessibility', 'interface review', 'find UI bugs', or before any release when quality is in question."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: quality
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Audit

A practical interface audit that finds defects, ranks them, and proves fixes. It is
not a vibe check. Every finding names the element, the rule, the user impact, and how
to reproduce it without assistive technology first.

## When to use

- Before shipping a page, component, or redesign.
- A user reports "keyboard does not work", "focus disappears", or "it breaks on mobile".
- An AI-generated UI looks right in a screenshot but was never operated.
- Pair with `devsnips-ship` before a release.

## Audit passes (do them in this order)

### 1. Semantics and structure

- One `<h1>` per page; heading levels do not skip. Headings describe sections, not styles.
- Use real `<button>` for actions, `<a href>` for navigation. Never attach click
  handlers to `<div>` or `<span>`.
- Landmarks exist: `<header>`, `<nav>`, `<main>`, `<footer>`; page has a skip link.
- Lists are `<ul>/<ol>` when items are enumerable. Tables use `<th scope>` and
  `<caption>` when they show data.
- Images have useful `alt`; decorative images use `alt=""`. Icon-only buttons have
  an accessible name (`aria-label` or visually hidden text).
- Form controls have a programmatic `<label>`; placeholders are not labels.

### 2. Keyboard and focus

- Tab through the entire page. Every interactive element is reachable, in visual
  order, and shows a visible focus indicator (outline or equivalent, not removed).
- Enter/Space activate buttons; Enter activates links; Escape closes dialogs, menus,
  and popovers; arrow keys move within tabs, menus, and radio groups.
- Focus is never trapped outside a modal. When a dialog opens, focus moves inside;
  when it closes, focus returns to the trigger.
- No keyboard traps. Custom widgets match native behavior where possible.
- Skip link works and becomes visible on focus.

### 3. Colour and readability

- Text contrast >= 4.5:1 (3:1 for large text >= 24px or >= 18.66px bold). Check muted
  text, placeholder text, disabled controls, and focus rings.
- Information is never conveyed by colour alone: pair with text, icon, or shape.
- Body measure 45-75 characters; line-height >= 1.4 body; paragraphs have space.
- Text remains readable at 200% zoom and with increased text spacing; no clipped labels.

### 4. Forms and feedback

- Every error is announced and associated with its field (`aria-describedby`,
  `aria-invalid`), describes how to fix it, and does not rely on red alone.
- Submit shows a loading state, prevents double submit, and reserves layout space.
- Success and failure are visible and announced (`role="status"` / `aria-live="polite"`;
  assertive only for errors that need attention).
- Required fields are marked in text and in markup, not only with an asterisk.

### 5. Responsive and reflow

- Test widths: 320, 375, 768, 1024, 1440, and 200% zoom on desktop.
- No horizontal scrolling at 320px unless the content genuinely requires 2D scrolling
  (tables can scroll in a labelled region).
- Tap targets at least 44x44px (or 24px with generous spacing); no hover-only controls.
- Images and media reserve dimensions (`width`/`height` or `aspect-ratio`) and never
  shift layout. Long strings wrap; buttons do not overflow.
- Sticky headers/footers do not cover focused elements or content.

### 6. States and resilience

- Every async surface has loading (skeleton or progress, not blank), empty, error, and
  success states. Empty states say what happened and what to do next.
- Offline or failed requests can be retried. Disabled buttons explain why or are
  replaced by validation.
- Motion respects `prefers-reduced-motion`. Nothing flashes more than 3 times per second.
- No layout shift from font loading, images, ads, or injected banners.

## Severity

| Level | Meaning | Examples |
| --- | --- | --- |
| Blocker | A user cannot complete the task | keyboard trap, unlabeled input, invisible focus in a checkout, crash on mobile |
| Major | Task is possible but painful or inaccessible | contrast failure on body text, focus lost after dialog close, 320px overflow |
| Minor | Friction or inconsistency | weak empty state, hover-only hint, inconsistent icon sizes |
| Note | Not a defect; worth watching | 1.6s entrance, dense table on mobile |

## Manual test protocol

1. **Keyboard only:** hide the mouse. Complete the primary task. Record every stop.
2. **Zoom:** 200% browser zoom at 1280px. Re-check layout and clipping.
3. **Reduced motion:** enable the OS setting. Re-check reveals and loaders.
4. **Throttle:** slow network + CPU 4x. Watch loading and layout shift.
5. **Screen reader smoke test** (optional but useful): VoiceOver/NVDA on the primary
   flow. Confirm names, roles, states, and error announcements.

## Without AI

Run the six passes as a checklist. For each finding write one line:
`severity | location (file/selector) | problem | reproduction | fix`. Fix blockers and
majors, re-run the same reproduction, then update the line to `verified`.

## Output format

```md
## Audit summary
- Blockers: n, Majors: n, Minors: n
- Verdict: PASS / PASS WITH FIXES / FAIL

## Findings
| Severity | Location | Problem | Reproduce | Proposed fix | Status |
| --- | --- | --- | --- | --- | --- |
```

Only claim a pass for checks you actually performed. List what was not tested.

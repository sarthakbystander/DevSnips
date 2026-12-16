---
name: devsnips-polish
description: "Use for the final 5 percent pass that makes an interface feel premium: optical alignment, focus rings, interactive states, empty and error states, copy tightening, border and shadow consistency, spacing rhythm, and small responsive details. Works for humans and agents with or without AI. Trigger for 'polish this', 'final details pass', 'make it feel premium', 'tighten the UI', or after a feature is functionally complete."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: design
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Polish

Polish is not adding more. It is removing the small inconsistencies that make a user
pause: a one-pixel misalignment, a label that shifts on hover, a focus ring that is
invisible on one surface, an error that says "Invalid input". Do this pass after the
feature works and after `devsnips-audit` has cleared blockers.

## When to use

- A component or page works but feels unfinished.
- Right before a demo, launch, or portfolio screenshot.
- After merging a library resource that is close to the project's visual language.
- Pair with `devsnips-taste` for direction and `devsnips-audit` for defects.

## The polish checklist

### Alignment and rhythm

- [ ] Every spacing value comes from the project scale; no arbitrary 13px or 19px gaps.
- [ ] Icon-plus-label pairs are optically centered, not mathematically box-centered.
- [ ] Button text sits visually centered at every size; check descenders and caps.
- [ ] Baseline of adjacent cards, inputs, and labels lines up on the same row.
- [ ] Section rhythm is consistent: same top/bottom gap for equivalent sections.
- [ ] Long headings and short headings keep the same gap to the content below.
- [ ] Borders sit on the pixel grid at 1x; no half-pixel blur from transforms.

### Typography

- [ ] Numbers that change (counts, timers, prices) use tabular figures so widths do not jump.
- [ ] No orphan single words in headings if a `text-wrap: balance` rule fixes it naturally.
- [ ] Body copy uses `text-wrap: pretty` (progressive enhancement) where supported.
- [ ] Uppercase labels have letter-spacing; body text does not.
- [ ] Line lengths stay in the 45-75 character range; no full-width paragraphs on desktop.
- [ ] Link underlines have offset and thickness that survive dark mode and zoom.
- [ ] Truncation has a tooltip or expand path; never silently cut meaningful content.

### States

For every interactive element, verify and style: default, hover, active/pressed,
focus-visible, disabled, selected/current, loading, error, success, empty.

- [ ] Focus ring has at least 3:1 contrast against both the component and its background.
- [ ] Hover does not cause layout shift (no border width or font-weight change on hover;
      use shadow, background, outline, or pre-reserved space).
- [ ] Disabled controls look inert but still meet 3:1 for essential boundaries; they do
      not rely on opacity alone to communicate.
- [ ] Active/pressed state moves at most 1px or darkens slightly; it is felt immediately.
- [ ] Loading states reserve final dimensions so nothing jumps when content arrives.
- [ ] Empty states have a clear one-line explanation and one next action.
- [ ] Errors say what went wrong and exactly how to fix it; no error codes as the title.

### Surfaces, borders, shadows

- [ ] One border colour token per surface role; no stray `#e5e7eb` in components.
- [ ] Shadows use one recipe set (sm/md/lg) and are tinted with the ink colour, not pure black.
- [ ] Cards do not nest: a bordered card inside a bordered card needs a different surface role.
- [ ] Radii nest correctly: inner radius <= outer radius minus padding.
- [ ] Dividers appear only where space cannot separate groups well enough.
- [ ] Sticky headers get a subtle bottom border or shadow only once content scrolls beneath.

### Copy

- [ ] Buttons are verbs: "Save changes", "Create account", "Send invite", not "Submit" or "OK".
- [ ] Labels name the thing, not the field type: "Work email" not "Email input".
- [ ] Helper text describes the format or constraint before the error happens.
- [ ] Error copy is specific and actionable: "Use at least 8 characters" beats "Invalid password".
- [ ] Consistent sentence case for labels and buttons; consistent punctuation in lists.
- [ ] Remove filler: "Please note that", "In order to", "Simply", "Just".
- [ ] Numbers and units have a non-breaking space or proper formatting: 10 GB, $49/mo.

### Motion and interaction details

- [ ] Hover and press feedback exist on every clickable surface, including icon buttons.
- [ ] Transitions use the project tokens; no default `ease` on everything.
- [ ] Reduced motion is respected; nothing depends on animation to become usable.
- [ ] Scrollbars, selection colour, and focus-visible color are themed, not browser default
      blue on a brand surface.
- [ ] Tap highlight and 300ms delay are removed where appropriate (`touch-action: manipulation`).
- [ ] Cursor is `pointer` on all clickable elements and never on non-interactive text.

### Responsive details

- [ ] Check 320, 375, 768, 1024, 1440 widths for awkward wraps and clipped badges.
- [ ] No horizontal scroll from decorative absolutely positioned elements.
- [ ] Mobile menus close on navigation, Escape, and outside click.
- [ ] Buttons and inputs are at least 44px tall on touch layouts.
- [ ] Long user content (names, emails, URLs) wraps or truncates with a recovery path.

## 20-minute execution order

1. **Screenshot the current state** at desktop and mobile. Do not work from memory.
2. **Fix layout jitter first** (hover shifts, loading jumps, uneven section gaps).
3. **Fix focus and states** next; they are the most noticed by keyboard users.
4. **Fix typography and copy** after structure is stable.
5. **Tune surfaces** (borders, shadows, radii) against the token set.
6. **Re-screenshot** and compare side by side. Stop when the remaining changes are
   preference, not defects.

## Without AI

Use this file as a literal checklist in the pull request. For each item, mark pass,
fixed, or not applicable. Attach before/after screenshots at 1440px and 375px.

## Scoring rubric

Score 1 point per pass in each area (Alignment, Typography, States, Surfaces, Copy,
Motion, Responsive), out of 7. Anything below 6 is not polished yet. A score of 7 with
a known open item is still incomplete; mark the item, do not hide it.

## Output format

Report: checklist results with only the items that failed and what changed; before and
after screenshots; any items intentionally skipped and why.

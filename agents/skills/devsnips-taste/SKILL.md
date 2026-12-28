---
name: devsnips-taste
description: "Use when choosing or improving the visual direction of a web interface: typography, colour roles, spacing rhythm, hierarchy and a single deliberate flourish. Works for humans and agents with or without AI. Trigger for 'make it look better', 'choose a visual direction', 'design this page', 'give it taste', 'redesign this section', or when a UI is technically correct but feels generic."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: design
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Taste

Taste is not decoration. It is a small set of decisions made on purpose and repeated
everywhere until the interface feels inevitable. This skill turns a vague brief into
one defensible direction, a token set, and a pass/fail review. It works with no AI:
read it, fill in the decision sheet, apply the rules.

## When to use

- Starting any page, section, or component where "make it look good" is the ask.
- A UI is accessible and functional but reads as generic, template-like, or noisy.
- Two people disagree on a redesign and need a shared rubric instead of opinions.
- Pair with `devsnips` when the implementation will come from the library.

## The 20-minute direction pass

### 1. Read the brief

Write one sentence for each. If the user did not say, decide and state the assumption.

- **Audience:** who uses this and what do they already trust?
- **Job:** what is the one thing this page must make obvious?
- **Feeling:** three adjectives, at least one that is not "modern" or "clean".
- **Density:** pushed to scan a lot, or pulled to feel one thing?
- **Constraint:** brand colours, existing components, stack, content volume, accessibility.

### 2. Pick one direction

Do not blend directions. Choose the row that fits the brief.

| Direction | Type pairing | Palette | Density | Motion | Avoid |
| --- | --- | --- | --- | --- | --- |
| Minimal | one grotesk, weight contrast | one ink, one surface, one accent used < 5% | airy | fades only | decorative icons, extra cards |
| Editorial | serif display + sans body | warm off-white, ink, one saturated accent | generous | restrained fades, no bounce | equal-weight cards, cramped leading |
| Bold | heavy display sans + mono labels | high contrast, one loud accent | compact | fast and confident | hedging with too many accent colours |
| Playful | rounded sans, generous shapes | 2-3 saturated colours | balanced | springy, short | generic clip art, motion on every element |
| Technical | grotesk + mono | neutral greys, semantic green/red/amber | compact | near-instant | oversized hero, decorative gradients |
| Luxury | high-contrast serif + light sans, wide tracking on caps | near-black, cream, muted metal accent | airy | slow, smooth | bright primaries, cheap drop shadows |

### 3. Define tokens before pixels

Write these values down before styling a single component:

- **Type:** one display family, one body family (or one family in two weights). Scale
  with a clear ratio, e.g. 12 / 14 / 16 / 20 / 26 / 34 / 48, line-height 1.5 body,
  1.1-1.2 display.
- **Spacing:** one scale (4 or 8 base). Every gap, padding and margin comes from it.
- **Colour roles:** background, surface, raised surface, text, muted text, border,
  accent, accent-foreground, success, warning, danger. Check every text pair at 4.5:1
  minimum; large display text at 3:1.
- **Shape:** pick at most two radii (e.g. 8px controls, 16px containers). One shadow
  recipe, reused.
- **Density:** spacing step and control height come from the chosen density row.

### 4. Compose hierarchy

- One primary action per viewport. Secondary actions are visually quieter, not equal.
- Max two type families, max three font weights visible at once.
- Body measure 45-75 characters. Headlines 1.05-1.25 line-height.
- Group with space first, borders second, shadows last.
- Alignment edges should be traceable: pick left, center, or grid; do not mix per row.
- Empty space is a material; do not fill it because it exists.

### 5. Add one flourish

Pick exactly one memorable detail that reinforces the direction: an oversized index
number, a single animated rule, a distinctive hover reveal, a custom bullet, a
deliberate off-grid image. It must degrade gracefully (reduced motion, mobile, no
hover) and must not reduce contrast or readability.

### 6. Pass/fail review

Score each question pass/fail. Fix every fail before moving on.

- Can a stranger name the direction after 3 seconds?
- Is there one clear primary action per viewport?
- Are all colours from the defined roles, with no stray hex values?
- Do all spacings come from the scale?
- Is any element using a different radius or shadow than the tokens allow?
- Does the accent appear only where attention is deserved?
- Does it still read with system fonts and no images?
- Would it look wrong in a different direction's template? (Yes is good.)

## Without AI

1. Fill the direction sheet in a doc or a comment at the top of the stylesheet.
2. List tokens as CSS custom properties; reference only those properties.
3. Run the review in section 6 as a checklist in the pull request.

## With a decision model (optional)

If DevSnips MCP is installed, `decide` with plugin `ui-direction` returns direction,
density and motion stance from the brief, with a deterministic offline fallback:

```json
{ "plugin": "ui-direction", "state": "Playful budgeting app onboarding for teens" }
```

## Output format

Report: chosen direction and why; the token set; the one flourish; review results;
what you deliberately left out.

---
name: devsnips-motion
description: "Use when adding or refining motion in a web interface: transitions, hover and press feedback, entrances, scroll-linked reveals, and reduced-motion fallbacks. Works for humans and agents with or without AI. Trigger for 'add animation', 'make it feel alive', 'motion pass', 'transition polish', 'improve the hover state', or when motion feels janky, slow, or distracting."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: design
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Motion

Motion exists to explain change: what appeared, what moved where, what is now
interactive. If an animation does not answer one of those questions, remove it. This
skill gives a small timing system, a choreography order, performance rules, and a
mandatory reduced-motion path.

## When to use

- Adding hover, press, focus, open/close, or state-change feedback.
- Building entrances, reveals, page transitions, or a marquee/auto-playing detail.
- Motion feels sluggish, bouncy, noisy, or every element animates at once.
- A component hides or shows content and users lose track of where it went.

## The motion system

### Durations

| Token | Duration | Use |
| --- | --- | --- |
| `--motion-instant` | 90-120ms | press, toggle thumb, color change |
| `--motion-fast` | 150-180ms | hover, focus ring, small fades |
| `--motion-base` | 220-280ms | dropdowns, tooltips, accordions, cards |
| `--motion-slow` | 360-450ms | modals, drawers, page-level summaries |
| `--motion-ambient` | 6-20s | marquees, floating loops, progress shimmer |

Rules: exits are about 20% faster than entrances. Never animate a hover longer than
200ms. Anything above 500ms must be interruptible and user-initiated.

### Easing

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* entrances, reveals */
  --ease-in: cubic-bezier(0.55, 0, 1, 0.45);       /* exits */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* movement on screen */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);/* playful, small travel only */
}
```

No linear easing except continuous ambient loops and progress. No bounce on elements
that travel more than a few pixels.

### Properties

Animate only `transform` and `opacity` where possible. Animating `width`, `height`,
`top`, `left`, `margin`, `filter` or `box-shadow` is allowed only for tiny areas or
when the browser can composite it (check DevTools paint flashing). Use grid-template
rows or transform for accordions; use clip-path or opacity for reveals.

## Choreography

- **Entrance:** trigger -> container (fade/translate 8-12px) -> children stagger 30-50ms
  -> settled. Total under 450ms; never stagger more than 6 items.
- **State change:** label/icon crossfade at `--motion-fast`; the container adapts at
  `--motion-base`. Do not animate every border and shadow independently.
- **Move:** use a shared element where possible; otherwise fade out origin (120ms) then
  fade in destination (200ms) with a slight 4-8px offset in the direction of travel.
- **Hover:** animate exactly one or two things: a background shift, a 2-4px lift, an
  icon nudge, or an underline reveal. Never scale text or move layout.
- **Focus:** visible immediately or within 80ms; never delayed, never removed.
- **Loop:** pause on hover/focus where possible, keep motion slow and low-amplitude,
  and make it non-essential.

## Accessibility (mandatory)

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- Every entrance has a no-motion end state; nothing is hidden until animated in.
- Never flash more than 3 times per second.
- Do not hijack scroll, lock scrolling without a close control, or auto-play sound.
- Interactive motion must be interruptible: a second click or Escape returns control.
- A spinning loader keeps an accessible label; a live status region announces done.

## Checklist

- Does each animation answer "what changed"? If no, delete it.
- Are durations chosen from the token table, not invented per component?
- Do exits finish faster than entrances?
- Does anything large animate `width`, `height`, `top`, or `left`?
- Is every looping animation paused under reduced motion (and ideally on hover)?
- Does the UI remain fully usable with animations disabled?
- Does it run at 60fps on a mid-range phone? Test with 4x CPU throttle if unsure.
- Does focus remain visible and follow the content through transitions?

## Without AI

1. Add the duration and easing tokens to `:root`.
2. Apply the table above; replace arbitrary timings with tokens.
3. Paste the reduced-motion block and test by enabling the OS setting.
4. Record in the PR: what moves, why, duration, and its reduced-motion behavior.

## With a decision model (optional)

`decide` with `ui-direction` returns a `motion` boolean and recommends loading this
skill when noticeable motion fits the brief. `noul` answers are booleans, so no
interpretation is needed.

## Output format

Report: each animated element, which question it answers, duration/easing token,
reduced-motion behavior, and anything removed.

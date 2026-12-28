---
name: fix-overflow
description: "Diagnose clipped controls, horizontal overflow, overlapping content and broken responsive layouts in web components, grids and embedded previews."
license: MIT
---

# Fix overflow

Reproduce the first failing width with the original content and state. Check the nearest working width too. A layout that works at phone and desktop sizes may break immediately after the desktop links appear.

## Locate the constraint

Compare the viewport, container and first clipped child in CSS pixels. Check the document and each nested scrolling surface independently. Run this read-only probe in the relevant document when DOM inspection is available.

```js
Array.from(document.querySelectorAll("*"))
  .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
  .map(el => ({
    element: el, excess: el.scrollWidth - el.clientWidth,
    overflow: getComputedStyle(el).overflowX
  }))
```

Start with the deepest unexpected excess. Skip deliberate carousels and code panes. For overlapping siblings or translated controls, compare bounding rectangles and tab through the controls. A clean document width alone proves little.

## Choose a repair

- Flex row with a long filename — let the text item shrink with `min-inline-size: 0`. Wrap long tokens where appropriate. Preserve the action width and provide access to the full name if truncated.
- Flexible grid beside a sidebar — check the track minimum. Try `minmax(0, 1fr)` and inspect the child again. If the remaining width cannot fit the controls, stack them or switch navigation at the measured threshold.
- Data table — keep comparable columns together. If scrolling is necessary, confine it to a named, reachable region and confirm the last column is accessible.
- Embedded preview — inspect both frame and content. Measure a natural content wrapper, avoiding viewport-height minimums that feed back into the measurement. Include open menus and fixed dialogs separately. Verify shrinkage after close. For cross-origin frames use an agreed messaging contract with sender and size checks.

Avoid masking failures with global overflow hiding. Recheck at 320, 375 and 768 CSS pixels, one pixel on either side of the failing breakpoint, and with a longer label. Resize wide → narrow → wide. Report the limiting element, failing width and evidence that every action remains reachable.

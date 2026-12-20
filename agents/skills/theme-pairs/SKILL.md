---
name: theme-pairs
description: "Build or repair light and dark themes by tracing foreground and surface pairs through tokens, nested surfaces, controls and interactive states."
license: MIT
---

# Theme pairs

Reproduce the same screen in both themes with identical content. Determine which preference wins from the app’s current contract. Inspect the resolved theme on the document, component root, portal and any embedded document. Check whether a media query, class, attribute or stored preference is overriding the intended value.

## Trace a failing pair

Inspect the foreground and the surface actually behind it. Follow inherited color, custom properties, state selectors, ancestor opacity and translucent layers. For gradients and images inspect the least readable area under the text. An opaque root color alone cannot describe that pair.

Record the element, state, resolved foreground, effective background and owning rule. Compare these across both themes. Use a contrast checker on the composited colors when available. For ordinary text aim for at least 4.5 to 1, and for essential control boundaries and focus indicators aim for at least 3 to 1 against adjacent colors. Report unmeasured pairs as unverified.

## Repair at the right level

If a menu keeps a white surface while inheriting white text, bind its surface and foreground to the same theme scope. Use a local pair for an intentionally light card in a dark page. Change a shared token only after checking its other consumers. Preserve semantic colors and supply a text or icon cue where color alone conveys state.

For an embedded demo with an independent toggle, apply its preference after load and again after remount. Confirm the host preference stays intact. Check native inputs and scrollbars as well as authored styles.

Toggle light → dark → light while a menu is open. Tab through focus, hover and selected states. Reload with an explicit preference opposite to the system setting. Report the root cause and the before/after pair for each distinct fix.

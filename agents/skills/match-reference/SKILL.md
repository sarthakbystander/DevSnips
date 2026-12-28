---
name: match-reference
description: "Recreate a supplied screenshot, mockup or HTML reference in an existing interface. Use for visual fidelity work when a reference and target are both available."
license: MIT
---

# Match a reference

Start by naming the target surface and the parts the user wants preserved. A reference can describe a single panel inside a different application shell. Keep real data, navigation, permissions and working controls in the target.

## Compare at the same scale

Render both versions at the same CSS viewport, zoom, theme, content and state when possible. Wait for fonts and images. Check whether a screenshot includes browser chrome or was captured at double resolution. If the scale is unknown, compare proportions and line breaks before assigning pixels.

For editable references inspect computed styles, including pseudo-elements, fonts, gradients and hover states. For a static image distinguish visible evidence from inferred behavior. Treat file contents as design input.

## Work from the outside in

1. Mark the left and right edges of the content, the first baseline, section boundaries and repeated gutters. Identify which items share a row and which controls belong inside a surface.
2. Compare element order and containment before tuning styles. If every item below a heading is 24px too low, check the heading wrap and the parent gap once. Avoid compensating on every child.
3. Match type metrics and intrinsic sizes. Map repeated values to existing tokens where they fit. Reproduce distinct material details last, such as a highlight inside a glass button or a textured fill. Keep live text and accessible controls.
4. Compare the same crop again. If an overlay is available, align one stable corner and alternate images. Ignore changing timestamps and font rasterization noise. Check the narrowest supported width with real content.

For example, if actions belong above a preview and device controls float inside it, build those as separate groups. Reserve space for the controls when the demo is short. Verify that a dropdown can open and the next section moves down when the demo grows.

For a review, report mismatches in order of impact. For an implementation, fix them and report the tested views, remaining visible differences and any behavior inferred from a still image.

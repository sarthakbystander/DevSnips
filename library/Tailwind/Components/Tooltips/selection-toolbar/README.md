# Selection Toolbar

Select a passage to highlight, copy, or share a quote in a viewport-aware floating toolbar.

## Usage

```bash
npx devsnips add Tailwind/Components/Tooltips/selection-toolbar
```

Copy `code.html` into a Tailwind project. Open `preview.html` to try the same component.

- Drag over or long-press the passage, or use **Select passage** to select it and focus the first action. With an active selection, **Alt+F10** focuses the toolbar. Arrow keys move between its actions, **Home** and **End** jump to either end, and **Escape** dismisses it.
- **Highlight** preserves inline formatting; **Undo** removes the latest highlight made here. **Copy** copies the selected text. **Share quote** copies a formatted quotation with the passage title, not a link or external post. If the clipboard is unavailable, a selectable field appears in the floating panel.
- The toolbar follows the active line, flips at viewport edges, and sits below a native touch selection where space permits. It settles only while the selection changes and snaps into position when reduced motion is requested.

### Motion

The indigo seam traces the visible selection runs, not a copy of the text. Dragging charges the seam; release opens the existing toolbar from its attachment point. Highlight advances an amber matte across the actual words and Undo retracts their outline. Touch uses a simpler treatment. Set `data-st-motion="lite"` on the wrapper for the lighter version on all inputs; the OS reduced-motion setting always wins and removes the animated seam and matte. The component does not load an animation dependency.

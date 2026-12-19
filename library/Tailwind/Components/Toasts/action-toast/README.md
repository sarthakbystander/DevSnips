# Action Toast

Archive a draft, then take it back with Undo. The same folded corner leads a paper sheet through the tray lip, to the stamped receipt, and back again. The indigo line is the real Undo window.

## Usage

```bash
npx devsnips add Tailwind/Components/Toasts/action-toast
```

Copy `code.html` into a Tailwind project. Open `preview.html` to try the demo.

```js
const toast = showToast({
  title: 'Draft archived',
  description: 'Release notes',
  action: 'Undo',
  duration: 8000,
  onAction: restoreDraft
});
// toast.dismiss() closes the receipt without running onAction.
```

Only the newest toast is active. A positive, finite `duration` sets the timeout in milliseconds; `0` leaves it open. Hover, focus inside the receipt, holding a drag, or switching away from the tab pauses the same deadline shown by the line. **Restore** remains available after the receipt closes.

Tab reaches **Undo**, then **Dismiss**. Escape closes without undoing. Drag the receipt sideways to dismiss it at a quarter of its width (up to 92px); release a short pull and it returns. The Archive and Undo actions remain available during the paper transfer. Reversing either action during flight retraces the current pose.

The material pass uses a short-lived, pointer-transparent Canvas layer with real tray and receipt contours; there is no animation dependency or idle loop. Reduced motion skips the transfer, lighting and spring, and steps the countdown instead of sweeping it.

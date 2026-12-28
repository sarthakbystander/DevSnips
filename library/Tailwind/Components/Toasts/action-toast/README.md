# Action Toast

Archive a draft with a time-limited Undo action that restores it immediately.

## Usage

```bash
npx devsnips add Tailwind/Components/Toasts/action-toast
```

Copy `code.html` into a Tailwind project. Open `preview.html` to try the demo.

Use `showToast({ action, onAction, duration })` after a reversible change. The demo archives and restores a local draft.

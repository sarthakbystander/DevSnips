# Event Toast (`ToastContainer` & `showToast`)

A clean, event-driven toast notification system (no avatar/photo) with pause-on-hover progress bar, custom accent colors, keyboard dismissal, and inline markdown-like formatting (`**bold**`, `*italic*`, `==highlight==`, `` `code` ``).

> Need an avatar/photo with emotion animations? See the sibling `avatar-toast` variant.

## Requirements

- **React** 18+
- **framer-motion**
- **Tailwind CSS**

## Usage

```tsx
import { ToastContainer, showToast } from "./code";

export function App() {
  return (
    <>
      <ToastContainer position="top-right" />
      <button
        onClick={() =>
          showToast("Saved **settings.json** ==successfully==!", {
            type: "reward",
          })
        }
      >
        Trigger Toast
      </button>
    </>
  );
}
```

## Props (`ToastContainer`)

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultDuration` | `number` | `3500` | Default auto-dismiss duration in ms (`1500`–`10000`) |
| `maxToasts` | `number` | `3` | Maximum concurrent toasts displayed |
| `position` | `ToastPosition` | `"top-right"` | `"top-right"`, `"bottom-right"`, `"top-left"`, or `"bottom-left"` |
| `accentColor` | `string` | — | Optional custom hex color for badge, highlight, and progress bar |

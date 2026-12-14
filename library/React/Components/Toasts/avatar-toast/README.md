# Avatar Toast (`ToastContainer` & `showToast`)

An event-driven toast notification system with an animated avatar/photo, Framer Motion emotion animations (`bounce`, `wiggle`, `surprise`, `nod`, `happy`, `thinking`), pause-on-hover progress bar, custom accent colors, and inline markdown-like formatting (`**bold**`, `*italic*`, `==highlight==`, `` `code` ``).

> Prefer a cleaner toast without an avatar/photo? See the sibling `event-toast` variant.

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
      <ToastContainer avatarSrc="/avatar.png" position="top-right" />
      <button
        onClick={() =>
          showToast("You unlocked **Dark Mode** ==+50 XP==!", {
            type: "reward",
            emotion: "bounce",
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
| `avatarSrc` | `string` | — | Default avatar image URL for all toasts |
| `fallbackInitial` | `string` | `"!"` | Initial shown when no `avatarSrc` is provided |
| `defaultDuration` | `number` | `3500` | Default auto-dismiss duration in ms (`1500`–`10000`) |
| `maxToasts` | `number` | `2` | Maximum concurrent toasts displayed |
| `position` | `ToastPosition` | `"top-right"` | `"top-right"`, `"bottom-right"`, `"top-left"`, or `"bottom-left"` |
| `accentColor` | `string` | — | Optional custom hex color for badge, highlight, and progress bar |

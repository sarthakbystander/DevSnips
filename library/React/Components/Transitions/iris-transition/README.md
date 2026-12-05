# IrisTransition & IrisLink

A fullscreen circular iris-out transition that closes inward toward the clicked element's coordinates, with 8 aperture border styles, `prefers-reduced-motion` support, and an optional synthesized Web Audio felt-piano motif.

## Requirements

- **React** 18+ (`react-dom` for `createPortal`)
- **Tailwind CSS**

## Usage

### Using `IrisLink` (Drop-in `<a>` replacement)

```tsx
import { IrisLink } from "./code";

export function Nav() {
  return (
    <IrisLink
      href="/arcade"
      borderStyle="violet-glow"
      playPianoSfx
      pianoMotif="ascending"
      className="px-4 py-2 rounded-lg bg-violet-600 text-white"
    >
      Enter Arcade
    </IrisLink>
  );
}
```

### Using `IrisTransition` directly

```tsx
import { useState } from "react";
import { IrisTransition } from "./code";

export function CustomTrigger() {
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);

  return (
    <>
      <button
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
        }}
      >
        Trigger Iris
      </button>
      <IrisTransition
        origin={origin}
        borderStyle="double-retro"
        onComplete={() => console.log("Closed!")}
      />
    </>
  );
}
```

## Border Styles

`none` · `violet-glow` · `double-retro` · `gold-arcade` · `dashed-rifling` · `soft-rim-glow` · `spotlight-edge` · `hairline-subtle`

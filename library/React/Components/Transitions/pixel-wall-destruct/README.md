# WallDestructOverlay (Pixel Wall Transition)

A fullscreen running-bond pixel brick wall overlay that either builds up (`fill`) or collapses (`destruct`) with physics-like rotation, staggered timing, built-in Web Audio brick SFX, `prefers-reduced-motion` support, and 5 brick border styles.

## Requirements

- **React** 18+ (`react-dom` for `createPortal`)
- **Tailwind CSS**

## Usage

```tsx
import { useState } from "react";
import { WallDestructOverlay } from "./code";

export function PageReveal() {
  const [active, setActive] = useState(true);

  return (
    <WallDestructOverlay
      active={active}
      mode="destruct"
      borderStyle="pixel-brick"
      durationSeconds={1.2}
      playSfx
      onComplete={() => setActive(false)}
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | — | Triggers and displays the overlay |
| `mode` | `"fill" \| "destruct"` | `"destruct"` | Build wall up or collapse it down |
| `borderStyle` | `WallBorderStyle` | `"pixel-brick"` | `pixel-brick`, `neon-violet`, `retro-bevel`, `cracked-stone`, `none` |
| `durationSeconds` | `number` | `1.5` | Total animation duration |
| `palette` | `string[]` | Red brick shades | Custom hex/CSS colors for the bricks |
| `playSfx` | `boolean` | `true` | Play built-in Web Audio brick fill/destruct SFX |
| `sfxUrls` | `{ fill?: string; destruct?: string }` | — | Optional custom audio files (overrides built-in SFX) |
| `sfxVolume` | `number` | `0.6` | SFX volume from `0` to `1` |
| `onComplete` | `() => void` | — | Fired when the animation finishes |

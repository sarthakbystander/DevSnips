# MusicControl

A sleek, self-contained audio player popover with a compact pill trigger, animated equalizer bars, keyboard-accessible seek scrubber, shuffle/repeat/volume controls, and a collapsible track queue.

## Requirements

- **React** 18+
- **Tailwind CSS**

## Usage

```tsx
import { MusicControl, type MusicTrack } from "./code";

const tracks: MusicTrack[] = [
  { id: "1", title: "Midnight Drive", artist: "Synthwave", src: "/audio/track1.mp3", hue: 262 },
  { id: "2", title: "Lo-Fi Rain", artist: "Chillhop", src: "/audio/track2.mp3", hue: 168 },
];

export function Header() {
  return <MusicControl tracks={tracks} initialVolume={0.5} popoverAlign="right" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tracks` | `MusicTrack[]` | — | List of audio tracks (`id`, `title`, `artist`, `src`, optional `hue`) |
| `initialVolume` | `number` | `0.5` | Initial playback volume (`0` to `1`) |
| `popoverAlign` | `"left" \| "right"` | `"right"` | Horizontal alignment of the player popover |
| `className` | `string` | `""` | Additional classes on the outer container |

## Accessibility

- `aria-expanded`, `aria-haspopup="dialog"`, and `Escape` / outside-click dismissal.
- `role="slider"` scrubber supports `ArrowLeft` / `ArrowRight` (±5s) and `Home` / `End`.
- Respects `prefers-reduced-motion` on equalizer bars and disc spin.

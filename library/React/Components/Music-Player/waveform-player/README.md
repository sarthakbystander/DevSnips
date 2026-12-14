# WaveformPlayer

A card-style audio player popover featuring a gradient hero track card, interactive vertical-bar waveform scrubber, built-in color wheel, shuffle/repeat/volume controls, and a collapsible playlist drawer. Adapts to DevSnips `--ds-*` light/dark tokens and mobile viewports.

> Looking for a more minimal compact player? See the sibling `music-control` variant.

## Requirements

- **React** 18+
- **Tailwind CSS**

## Usage

```tsx
import { WaveformPlayer, type WaveformTrack } from "./code";

const tracks: WaveformTrack[] = [
  { id: "1", title: "The Mountain", artist: "Retro Game", src: "/audio/mountain.mp3" },
  { id: "2", title: "Lounge Chill", artist: "VelarioMusic", src: "/audio/lounge.mp3" },
];

export function Header() {
  return <WaveformPlayer tracks={tracks} accentColor="#E87996" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tracks` | `WaveformTrack[]` | — | List of audio tracks (`id`, `title`, `artist`, `src`, optional `color`) |
| `initialVolume` | `number` | `0.65` | Initial playback volume (`0` to `1`) |
| `accentColor` | `string` | `"#E87996"` | Default accent hex color (also customizable live via the built-in color wheel) |
| `defaultOpen` | `boolean` | `false` | Whether the player popover starts open |
| `popoverAlign` | `"left" \| "right"` | `"right"` | Horizontal alignment of the popover on `sm+` screens |
| `className` | `string` | `""` | Additional classes on the outer container |

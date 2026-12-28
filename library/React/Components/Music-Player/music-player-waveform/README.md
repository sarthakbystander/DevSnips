# Music Player (Waveform)

An upgraded turntable & waveform audio player component for React + Tailwind CSS. Features a kinetic mini-player pill with an SVG progress ring and live equalizer, a responsive glassmorphic panel (anchored popover on desktop, portaled bottom sheet on mobile), a vibrant turntable stage with a spinning vinyl disc and pivoting tonearm, a live audio-reactive 56-bar waveform scrubber, a custom hue colour wheel with **Follow track** toggle, a physics-driven **WakeSlider** volume control, and a sliding playlist drawer.

Built on a self-contained Web Audio API engine with smooth fade-in/out ramps, `AnalyserNode` FFT levels, iOS Safari `GainNode` fallback, autoplay gesture unlock, `MediaSession` hardware controls, and `localStorage` persistence.

## Requirements

- **React** 18+ (`react`, `react-dom`)
- **Tailwind CSS**

Zero additional runtime dependencies required.

## Usage

```tsx
import {
  MusicPlayerWaveform,
  type MusicPlayerTrack,
} from "./code";

const tracks: MusicPlayerTrack[] = [
  {
    id: "retro-game",
    title: "Retro Game",
    artist: "The_Mountain",
    url: "/songs/retro-game.mp3",
  },
  {
    id: "lounge-chill",
    title: "Lounge Chill",
    artist: "velariomusic",
    url: "/songs/lounge-chill.mp3",
  },
];

export function Header() {
  return (
    <MusicPlayerWaveform
      tracks={tracks}
      albumName="My App"
      defaultHue={158}
    />
  );
}
```

## Required CSS Keyframes

Add these rules to your global stylesheet (already included inline in `preview.html`):

```css
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@keyframes eqBarBounce {
  0%, 100% { transform: scaleY(0.22); }
  50% { transform: scaleY(1); }
}
.eq-bar { transform-origin: bottom; will-change: transform; }
.eq-bar-1 { animation: eqBarBounce 0.9s ease-in-out infinite 0s; }
.eq-bar-2 { animation: eqBarBounce 0.9s ease-in-out infinite 0.3s; }
.eq-bar-3 { animation: eqBarBounce 0.9s ease-in-out infinite 0.6s; }

@keyframes vinylSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.vinyl-spin { animation: vinylSpin 7s linear infinite; will-change: transform; }

@media (prefers-reduced-motion: reduce) {
  .eq-bar-1, .eq-bar-2, .eq-bar-3, .vinyl-spin { animation: none !important; }
}

.wks { display: flex; align-items: center; gap: 8px; padding: 0; color: var(--ds-color-foreground, #F5F1E8); }
.wks-track { display: flex; align-items: center; gap: 4px; cursor: pointer; touch-action: none; user-select: none; border-radius: 6px; }
.wks-track:focus-visible { outline: 2px solid var(--ds-color-focus-ring, #8B5CF6); outline-offset: 6px; }
.wks-bar { flex: none; width: 3px; border-radius: 3px; background: color-mix(in srgb, var(--ds-color-foreground, #F5F1E8) 32%, var(--ds-color-surface, #141414)); transform-origin: 50% 50%; transition: background-color 160ms ease; }
.wks-bar[data-on] { background: var(--ds-color-foreground, #F5F1E8); }
.wks-value { min-width: 3ch; font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--ds-color-foreground, #F5F1E8) 72%, var(--ds-color-surface, #141414)); }
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tracks` | `MusicPlayerTrack[]` | `[]` | Array of tracks (`id`, `title`, `artist`, `url`, optional `filename`, `format`) |
| `albumName` | `string` | `"DevSnips Audio"` | Album label sent to `navigator.mediaSession.metadata` |
| `defaultVolume` | `number` | `0.35` | Initial playback volume (`0` to `1`) when no value is stored |
| `defaultHue` | `number` | `158` | Default accent hue (`0` to `360`) |
| `defaultOpen` | `boolean` | `false` | Opens the player popover/sheet immediately on mount |
| `autoStart` | `boolean` | `false` | Attempts to start playback automatically when mounted |
| `popoverAlign` | `"left" \| "right"` | `"right"` | Horizontal alignment of the desktop popover |
| `className` | `string` | `""` | Additional classes on the outer container |

## Accessibility

- Trigger pill exposes `aria-expanded` and `aria-haspopup="dialog"`.
- Panel and colour wheel popover use `role="dialog"` with `aria-label`.
- Waveform scrubber, hue wheel, and `WakeSlider` use `role="slider"` with full arrow-key support (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`, plus `Home`/`End` on seek and volume).
- **Follow track** uses `role="switch"` with `aria-checked`.
- `Escape` closes the colour wheel first, then the panel; `Space` toggles play/pause when focus is not inside an interactive control.
- Respects `prefers-reduced-motion` across vinyl spin, equalizer, waveform modulation, and panel transitions.

## Responsive Behavior

- Desktop (`>= 640px`): anchored `352px` glassmorphic popover aligned to the trigger pill, with inline `WakeSlider` volume control on hover/fine-pointer devices.
- Mobile (`< 640px`): portaled bottom sheet with backdrop blur and safe-area bottom inset.

## Dependencies

- `react` 18+
- `react-dom` (for `createPortal` on mobile bottom sheet)
- Tailwind CSS

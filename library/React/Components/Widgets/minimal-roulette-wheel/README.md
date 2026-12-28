# Apple Roulette (React)

Deep-3D European roulette wheel with champagne-brass rings, radial brushed-steel cone, 4-arm turret spinner, cubic pixelated readout, and physical impact audio.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import MinimalRouletteWheel from './code';

export default function App() {
  return <MinimalRouletteWheel />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on betting, spin, sound, and reset buttons
- **ARIA:** Native buttons with descriptive labels
- **Motion:** Listens to prefers-reduced-motion media query

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

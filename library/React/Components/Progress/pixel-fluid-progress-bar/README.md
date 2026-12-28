# Pixel Fluid Progress (React)

Glossy pixel-mosaic progress bar with sloshing liquid wavefront, splash droplets, drag-to-scrub, and sheen burst.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import PixelFluidProgressBar from './code';

export default function App() {
  return <PixelFluidProgressBar />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on mode, playback, and settings buttons
- **ARIA:** Native buttons for controls
- **Motion:** Respects prefers-reduced-motion

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

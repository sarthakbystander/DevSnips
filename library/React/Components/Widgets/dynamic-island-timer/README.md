# Island Timer (React)

Morphing pill timer with rolling digits and completion pulse.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import DynamicIslandTimer from './code';

export default function App() {
  return <DynamicIslandTimer />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings across all preset and playback controls
- **ARIA:** Native buttons for play, pause, reset, and duration presets
- **Motion:** Smooth layout morph transitions

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

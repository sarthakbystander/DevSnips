# F1 Lights (React)

Five-red-light launch reflex timer with random delay, false-start shake, and best ms readout.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import ReactionLightsCard from './code';

export default function App() {
  return <ReactionLightsCard />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on reset and start/tap controls
- **ARIA:** Native buttons with descriptive aria-label on reset control
- **Motion:** motion-reduce:transition-none on interactive transitions

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

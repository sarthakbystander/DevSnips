# Elastic Switch (React)

Squishy toggle with drag stretch and morphing inner icons.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import ElasticToggleSwitch from './code';

export default function App() {
  return <ElasticToggleSwitch />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on switch and controls
- **ARIA:** Switch role with aria-checked state
- **Motion:** Elastic spring animation

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

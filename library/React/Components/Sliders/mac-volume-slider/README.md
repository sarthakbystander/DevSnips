# Mac Volume (React)

Minimal macOS-style volume capsule with morphing digits and spring physics.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import MacVolumeSlider from './code';

export default function App() {
  return <MacVolumeSlider />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on interactive controls
- **ARIA:** Native buttons and slider semantics
- **Motion:** Spring-animated capsule motion

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

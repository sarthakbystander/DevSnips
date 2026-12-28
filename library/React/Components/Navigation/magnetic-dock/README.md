# Magnetic Dock (React)

macOS icon dock with proximity zoom.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import MagneticDock from './code';

export default function App() {
  return <MagneticDock />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on dock items
- **ARIA:** Native buttons with item labels
- **Motion:** Spring proximity transform

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

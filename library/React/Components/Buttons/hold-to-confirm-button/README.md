# Hold Confirm (React)

Liquid hold-to-confirm button with spring checkmark snap.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import HoldToConfirmButton from './code';

export default function App() {
  return <HoldToConfirmButton />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on confirm and control buttons
- **ARIA:** Native button element
- **Motion:** Spring-based liquid fill and checkmark transition

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

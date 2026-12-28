# Password Morph (React)

Password input with strength segments and sliding lock.

## Install Dependencies

```bash
npm install motion lucide-react react-useanimations clsx tailwind-merge
```

## Usage

```tsx
import PasswordStrengthMorph from './code';

export default function App() {
  return <PasswordStrengthMorph />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on input and visibility button
- **ARIA:** Native button labels for show/hide password
- **Motion:** Uses useReducedMotion hook from motion/react

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

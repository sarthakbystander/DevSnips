# Password Refined (React)

Frosted glass password input with sliding lock, animated visibility toggle, gold sparkle pop, soft Mac-style audio, and rule hints.

## Install Dependencies

```bash
npm install motion lucide-react react-useanimations clsx tailwind-merge
```

## Usage

```tsx
import PasswordStrengthRefined from './code';

export default function App() {
  return <PasswordStrengthRefined />;
}
```

## Optional Assets

- `public/sounds/cozy-asmr-white.ogg` — copied to `assets/cozy-asmr-white.ogg`. Copy to your app's `public/sounds/` folder for optional audio playback. (For Next.js, replace `import.meta.env.BASE_URL` with `/`.)

## Accessibility

- **Focus:** Visible focus-visible rings across input, visibility toggle, and controls
- **ARIA:** Proper button labels for visibility and audio toggles
- **Motion:** Uses useReducedMotion hook from motion/react

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

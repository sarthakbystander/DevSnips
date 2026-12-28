# Mini Mines (React)

Compact 5×5 monochrome Minesweeper card with flag toggle and flood-fill tile reveal.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import MiniMinesCard from './code';

export default function App() {
  return <MiniMinesCard />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on toolbar and grid buttons
- **ARIA:** Native buttons with aria-label on flag mode and reset controls
- **Motion:** motion-reduce:transition-none on tile transitions

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

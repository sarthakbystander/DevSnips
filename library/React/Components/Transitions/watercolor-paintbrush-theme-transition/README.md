# Watercolor (React)

Soft pigment blooms sweeping between light and dark themes with SVG mask reveal and animated brush.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import WatercolorPaintbrushThemeTransition from './code';

export default function App() {
  return <WatercolorPaintbrushThemeTransition />;
}
```

## Included Helper Files

Keep these sibling files in the same directory as `code.tsx` / `code.jsx`:

- `PaintbrushSwitchThemeTransition.tsx`
- `PaintbrushStickers.tsx`

## Accessibility

- **Focus:** Visible focus-visible rings on theme toggle and customization controls
- **ARIA:** Native button controls with clear labels
- **Motion:** Smooth SVG mask reveal with configurable duration

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

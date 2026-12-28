# Water Rings (React)

Minimal handheld water ring toss with dual pressurized jets, cross-swirl currents, peg-rim bounces, split back/front ring stacking, and knock-off physics.

## Install Dependencies

```bash
npm install motion lucide-react clsx tailwind-merge
```

## Usage

```tsx
import WaterRingToss from './code';

export default function App() {
  return <WaterRingToss />;
}
```

## Accessibility

- **Focus:** Visible focus-visible rings on all control and pump buttons
- **ARIA:** Native buttons for jets, shake, mute, rotate, and reset
- **Motion:** Uses dynamic physics animation loop

## Responsive

Designed to render cleanly at mobile and desktop widths without horizontal overflow.

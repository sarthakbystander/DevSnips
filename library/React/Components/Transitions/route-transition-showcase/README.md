# Route Transition Showcase

7 route transition modes including blinds, opposite-polarity curtain sweep, depth push, portal, iris, slide, and 3D flip.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { RouteTransitionShowcase } from "./code";

export function Example() {
  return <RouteTransitionShowcase delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

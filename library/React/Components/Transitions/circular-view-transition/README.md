# Circular View Transition

Circle, diamond, hexagon, or star wipe normalized from exact click coordinates with configurable delay.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { CircularViewTransition } from "./code";

export function Example() {
  return <CircularViewTransition delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

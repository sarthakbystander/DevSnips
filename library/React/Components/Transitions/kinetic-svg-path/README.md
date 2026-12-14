# Kinetic SVG Path

Measured SVG stroke drawing, marker sweep, hand-drawn circle, and strike reveal in light and dark mode.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { KineticSvgPath } from "./code";

export function Example() {
  return <KineticSvgPath delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

# Dia Gradient Sweep

Zero-dependency requestAnimationFrame chromatic gradient band sweeping across display headlines in light and dark mode.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { DiaGradientSweep } from "./code";

export function Example() {
  return <DiaGradientSweep delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

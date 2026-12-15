# Border Spotlight Grid

Cohesive 1-2 tone radial 1px border glow, corner reticles, and traveling beam with configurable delay.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { BorderSpotlightGrid } from "./code";

export function Example() {
  return <BorderSpotlightGrid delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

# Corner Peel Compare

Precision draggable curtain slicing 0% to 100% across high-contrast black-on-white and white-on-black layers.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { CornerPeelCompare } from "./code";

export function Example() {
  return <CornerPeelCompare delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

# Split-Flap Board

True top-half folding 3D mechanical character cascade display with live custom text input.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { SplitFlapBoard } from "./code";

export function Example() {
  return <SplitFlapBoard delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

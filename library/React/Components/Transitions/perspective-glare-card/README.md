# Perspective Glare Card

Cursor-tracked 3D tilt, specular metallic sheen, and full spec back face flip in light and dark mode.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { PerspectiveGlareCard } from "./code";

export function Example() {
  return <PerspectiveGlareCard delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

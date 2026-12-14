# Fanned Card Stack

Fanned card deck that spreads on hover and cycles via click or pointer flick in light and dark mode.

## Installation

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your React project. Zero external runtime dependencies required.

## Usage

```tsx
import { FannedCardStack } from "./code";

export function Example() {
  return <FannedCardStack delay={0} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `delay` | `number` | `0` | Transition/animation delay in milliseconds |
| `className` | `string` | — | Optional wrapper class |

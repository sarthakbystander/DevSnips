# Pet Avatar

Deterministic hand-drawn & RoughJS sketch SVG pet avatar generator for React (cat, dog, fox, bunny, panda).

## Installation

```bash
npm install roughjs
```

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your project.

## Usage

```tsx
import { PetAvatar } from "./code";

export function Example() {
  return <PetAvatar renderStyle="sketch" species="cat" seed="coder-cat" size={96} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `renderStyle` | `"clean" \| "sketch"` | `"clean"` | Clean vector or RoughJS hachure sketch |
| `seed` | `string` | random | Deterministic PRNG seed |
| `species` | `"cat" \| "dog" \| "fox" \| "bunny" \| "panda"` | random | Pet species |
| `fur` / `pattern` | `string` | random | Fur color & pattern |
| `collarType` / `collarColor` | `string` | random | Collar style & color |
| `expression` | `string` | random | `"smile" \| "happy" \| "wink" \| "cool" \| "surprised"` |
| `glasses` / `headwear` | `string` | random | Accessories |
| `bgColor` / `bgPattern` | `string` | random | Backdrop color & pattern |
| `size` | `number` | `120` | Width & height in pixels |

## Dependencies

- `roughjs` (used when `renderStyle="sketch"`)

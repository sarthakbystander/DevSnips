# Human Avatar

Deterministic hand-drawn & RoughJS sketch SVG human avatar generator for React.

## Installation

```bash
npm install roughjs
```

Drop `code.tsx` (or `code.jsx` for JavaScript projects) into your project.

## Usage

```tsx
import { HumanAvatar } from "./code";

export function Example() {
  return <HumanAvatar renderStyle="sketch" gender="male" seed="coffee-dev" size={96} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `renderStyle` | `"clean" \| "sketch"` | `"clean"` | Clean vector or RoughJS hachure sketch |
| `seed` | `string` | random | Deterministic PRNG seed |
| `gender` | `"male" \| "female"` | random | Base gender |
| `hair` / `hairColor` | `string` | random | Hair style & color |
| `expression` | `string` | random | `"smile" \| "happy" \| "wink" \| "cool" \| "surprised"` |
| `glasses` / `headwear` | `string` | random | Accessories |
| `clothes` / `clothesColor` | `string` | random | Outfit style & color |
| `skin` | `string` | random | Skin tone |
| `bgColor` / `bgPattern` | `string` | random | Backdrop color & pattern |
| `size` | `number` | `120` | Width & height in pixels |

## Dependencies

- `roughjs` (used when `renderStyle="sketch"`)

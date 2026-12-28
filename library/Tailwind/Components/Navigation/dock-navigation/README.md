# Dock Navigation

Six aligned, keyboard-accessible app links with a built-in Glass / Pixel switch. Glass is the default. Pixel uses six original 24×24 sprites, stepped motion, a matte coffee-colored rail and a two-pixel glint (no image filter). Each dock keeps its own style. Pointer distance controls magnification across neighbouring tiles; hit areas never move. Each glyph has an individual motion cue and a solid active state.

## Use
```bash
npx devsnips add Tailwind/Components/Navigation/dock-navigation
```
Copy `code.html` as-is, then replace the labels and sample fragment links with your routes. Set `aria-current="page"` on the active route. For client routers, update this attribute when programmatic navigation changes the active route. Native links, Tab and Enter work without JavaScript; on touch, the labels stay visible. Reduced motion disables magnification, idle cues and ripples. The effect needs no packages, CDN, React or animation runtime.

## Optional refractive surface
For WebGPU image refraction, wrap the dock and its background image in one element with `data-dock-scene`. Put `data-dock-backdrop` on a same-origin or CORS-readable `img` (up to 4096px per dimension) behind the dock. Give the image a real rendered size, `object-fit: cover` and centered `object-position`. Serve from HTTPS or localhost. See `preview.html` for a complete example.

The shader samples **that image**, not the DOM. It uses the rounded edge's changing normal and an air/glass refractive index to bend the sampled scene, plus a brief click ripple and directional rim light. Without an explicit image, suitable GPU, or image access, the dock keeps its CSS frosted-glass surface. Pointer hit-testing, labels and navigation do not depend on the renderer. The GPU draws on interaction/resize and sleeps at rest.

## Artwork
Outline/solid glyphs are [Heroicons](https://github.com/tailwindlabs/heroicons) (MIT, Tailwind Labs). The Finder folder’s opening gesture is adapted from [heroicons-animated](https://github.com/Aniket-508/heroicons-animated) (MIT, Aniket Pawar), expressed with the Web Animations API. Other gestures, scene artwork and glass shader are original. Keep the embedded MIT notices when redistributing the snippet.

Files: `code.html` · `preview.html` · `metadata.json` · `README.md`.

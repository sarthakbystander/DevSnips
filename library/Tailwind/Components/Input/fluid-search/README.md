# Fluid Search

An expandable search pill that splits from a single rounded bar into a detached search orb and input field using an SVG gooey filter and a clipped pixel-wave canvas transition.

## When to use

- Compact headers, toolbars, or dashboards where search starts collapsed and expands on demand.
- Command-style experiences that benefit from `Cmd/Ctrl+K` quick access and `Escape` dismissal.

## Install

```bash
npx devsnips add Tailwind/Components/Input/fluid-search
```

Copy `code.html` into your Tailwind CSS project. No extra packages, CSS files, or CDN dependencies are required; all styling uses Tailwind utility classes and the interaction logic is scoped to the sibling `<form>` element.

## Customization

- **Width:** Adjust `max-w-[360px]` on the `<form>` element. The bar shrinks smoothly on narrow viewports with no horizontal overflow.
- **Colors:** Change `bg-[#202123]` on the `[data-shape]` elements to re-theme the pill and orb. Surface specular highlights and dark-mode rings live on the two highlight overlay layers directly beneath the canvas.
- **Submit handler:** Attach your own `submit` listener to the `<form data-fluid-search>` element (or replace the status update in the inline script) to execute real searches.
- **Multiple instances:** Unique IDs are automatically generated for the SVG goo filter and `aria-controls` target when more than one instance is rendered on the same page. `Cmd/Ctrl+K` targets the first instance because it calls `preventDefault()`.

## Accessibility

- Uses `<form role="search">`, `aria-expanded`, `aria-controls`, dynamic `aria-label` values (`Open search` / `Close search`), and a `role="status"` live region for submission feedback.
- Applies `inert` to the collapsed input container so hidden controls cannot receive keyboard focus.
- Supports `Cmd/Ctrl+K` to open and focus, `Escape` to collapse and restore focus to the trigger, `Enter` to submit, and outside pointer-down dismissal when the input is empty.
- Visible `focus-visible` outlines on buttons and a `focus-within` halo on the pill surface.
- Respects `prefers-reduced-motion` by skipping the pixel-wave canvas animation and disabling CSS transitions via `motion-reduce:transition-none`.

## Responsive behavior

- Fluid width up to `360px` (`w-full max-w-[360px]`), tested cleanly at mobile (`375px`) and desktop (`1280px`) viewports without horizontal overflow.
- Sets `inputmode="search"` and `enterkeyhint="search"` on the query field for mobile keyboards.
- Wraps long status messages within the form bounds (`right-0 break-words`).

## Dependencies

- Tailwind CSS (v3.3+ for named `group/` and `group-data-[...]` variants)
- No external JavaScript libraries or icon packs

## Files

`code.html` · `preview.html` · `metadata.json` · `README.md`

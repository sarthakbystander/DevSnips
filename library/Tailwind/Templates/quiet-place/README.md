# Quiet Place

Quiet Place is a one-page Tailwind template for a quiet break. Its illustrated lakeside scene sits beside a silent timer. The field notes section lets visitors write and save a thought in their browser.

## Open or adapt the template

Open `pages/index.html` directly or serve the template directory with any static server. Keep `tailwind.css` alongside the `pages/` directory. The landscape is an inline SVG, and the timer and notes run with browser JavaScript. The page requests display and body fonts from Google Fonts and includes fallback fonts.

- Edit `pages/index.html` to change the copy, palette, landscape, duration presets, and writing prompt.
- Change the storage key in the inline script if you reuse this template for a different site on the same origin. Saving an empty note clears the saved entry. Notes are local to the browser and origin.
- Update and test the standalone `preview.html` after every page or stylesheet change.

## Rebuild

Run from the template folder.

```bash
npx --yes tailwindcss@3.4.17 --config tailwind.config.js --output tailwind.css --minify
node export-preview.js
```

The bundled page and preview can be hosted as static files. Node.js is only needed for regeneration.

## Verify your changes

- Check the landscape crop and timer controls at 320px, 375px, 768px, and desktop widths.
- Try each duration, then start, pause, resume, reset, and let the timer finish. It finishes silently.
- Save a note, reload, then clear and save it. Check that the writing area is still usable when storage is blocked.
- Walk through each control with a keyboard. Keep the skip link, labels, visible focus, live status messages, and reduced-motion support.

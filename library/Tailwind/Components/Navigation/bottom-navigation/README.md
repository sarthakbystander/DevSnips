# Bottom Navigation

Four evenly spaced destinations with a scrub-to-select gesture. On a pointer or touchscreen, press a tab, slide sideways to preview a destination, and release to navigate. Moving outside the bar or pressing Escape cancels. Links also work normally on click, tap or Enter.

## Usage

```bash
npx devsnips add Tailwind/Components/Navigation/bottom-navigation
```

Copy `code.html` into your page and keep the license notices. Replace the four example links with your actual URLs. The current-page marker follows the URL, including Back and Forward. No router, runtime animation library, or CDN request is required by the snippet. Without JavaScript the four native destinations remain available.

Assign `data-unread` on `<ds-bottom-tabs>` to update the Saved badge. Zero hides it. Numbers above 99 display `99+`; screen readers receive the exact count. Hover and keyboard focus expand the compact badge. Viewing a section does not mark anything read.

Above 760 CSS pixels the bar sits at the top, with horizontal icon/label pairs. At 760 CSS pixels and below the bar moves to the bottom and the same four tabs stack icons above labels, remove the filled desktop thumb, and respect the device’s bottom safe area. Reserve the corresponding page inset (e.g. 80px top on desktop; `padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))` on mobile). Add `viewport-fit=cover` to your viewport declaration to use safe-area insets. Variables `--bn-bg`, `--bn-text`, `--bn-muted`, and `--bn-soft` control the shared dark surface. Individual tab accents are set through `--tab-tone`.

## Motion and input

- The active glyph cues on selection, then after 2.85 seconds and every 4.6 seconds. It stops while the document is hidden, the bar is offscreen, or reduced motion is enabled.
- Scrubbing begins after 8 CSS pixels of horizontal travel. Preview never commits the route until release. The tolerance is 75px vertically and 12px beyond either horizontal edge. The visible art follows a device-pixel-snapped radial field; each link's underlying hit target stays fixed.
- A two-channel SVG displacement map bends the underlying screen during a drag. To enable a deterministic live content source, give a sibling content wrapper an ID (for example `id="gallery-page"`), then set `data-bn-scene="gallery-page"` on the tab component. Do **not** put the nav inside that wrapper. An explicit scene gets its own filter only while the gesture is active, with its previous filter restored afterwards. Without an explicit scene, backdrop-filter support varies; tab preview, glyph movement and navigation remain functional. The optional pre-rendered edge light and bottom vignette do not intercept clicks.
- Native Tab/Enter, arrow keys, Home, End and Escape. Focus indicators stay visible. Reduced motion keeps tap and scrub navigation but skips animated effects.

## Preview and attribution

The sketchbook is a runnable example, not part of the snippet. Use **New sketch** on the Home screen, then visit Saved to mark entries seen or Search to filter by title. Demo entries are in memory only. The nav itself has no Create button.

The inline, MIT-licensed Heroicons and heroicons-animated shapes retain their notices in `code.html`. Animated glyphs use browser-native Web Animations; no React, Motion or WebGL library is installed. The preview shell retains the upstream Tailwind CDN and optional Inter font; the component and local demo also work with external requests blocked.

`code.html` · `preview.html` · `metadata.json` · `README.md`

# Search with Suggestions

A dual-theme (light/dark) accessible ARIA combobox (`role="combobox"` + `role="listbox"` + `aria-activedescendant`) with inline category filtering, grouped suggestions, query match highlighting, a single traveling selection highlight, clear button, empty state, and `ArrowUp`/`ArrowDown`/`Enter`/`Escape`/`Tab` navigation.

- **Theming:** Responds to `.dark` / `.light`, `data-theme="dark" | "light"`, and `prefers-color-scheme`. `preview.html` includes a standalone theme toggle synced to `localStorage`.
- **Integration hook:** Dispatches a bubbling `resource-select` `CustomEvent` with the selected item payload in `detail`. Auto-focus is gated to top-level desktop windows so embedded catalog iframes never steal focus.
- **Usage:** Copy `code.html` for the scoped fragment or open `preview.html` for the standalone demo. Assign unique IDs to `resource-search`, `resource-results`, and `ds-keyboard-help` when rendering multiple instances on one page.

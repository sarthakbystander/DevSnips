# Northwind Studio

A React, TypeScript, Vite, and Tailwind file workspace for creative teams. Charcoal and white themes with frosted surfaces frame the folder shelf, file table, and file inspector. Use the top-left sidebar control and the sun or moon in the toolbar to set your layout and appearance. Both preferences persist in the browser.

## Run locally

```sh
npm ci
npm run dev
npm run build
```

Open `preview.html` directly for an interactive, offline preview. Run `npm run build:preview` to refresh it after editing the source.

## Try the workflow

1. Open **Actions for Studio brief.pdf** and choose **Move to folder → Client projects → Fieldwork → Contracts**. On a desktop you can also drag a file name onto a visible folder card.
2. Follow the nested folders in **Browse folders** or press **Ctrl+K / ⌘K** to search by filename across the library.
3. Open the file inspector, switch between list and grid, or select several files and move them together.
4. Move a record to Trash and restore it from the Trash view or undo the action from the notification.

Import reads the name and size of each selected file. It stores metadata in browser storage and does not retain or transmit file contents. Shared markers are local labels. To reset the demo, clear the browser's `northwind-studio-v1` storage key for the current origin.

## Customize

Edit the folder tree, document records, and collaborators in `src/library.ts`. Change theme values at the top of `src/styles.css`. Folder IDs, the current view, query, and presentation preferences are represented in the URL hash so the standalone preview can navigate without a server.

## Libraries and references

- [Motion for React](https://motion.dev/docs/react-animate-presence) handles inspector and notification transitions.
- [Radix Primitives](https://www.radix-ui.com/primitives) handles cascading menus and dialog focus.
- [Lucide](https://lucide.dev/) supplies the interface icons.
- [Aceternity UI](https://ui.aceternity.com/) and [Kobra command menu](https://kobra.systems/components/command-menu) informed the import and search presentation.

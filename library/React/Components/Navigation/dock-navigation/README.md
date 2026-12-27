# Dock Navigation (React)

Dual-theme Monochrome ASCII Material dock navigation bar with tactile beveled items, active indicator, tooltips, keyboard focus rings, and reduced-motion support.

## Usage

```tsx
import DockNavigation from './code';

export default function App() {
  return <DockNavigation />;
}
```

Place the dock inside your own layout; the component does not center or restyle
the document. It reads the existing root light/dark theme and uses its own panel
width to switch to the compact layout. Carbon and Pixel state is per instance.

The example uses native hash links. Handle the bubbling
`docknavigate` custom event if your app needs to observe the selected route;
read the selected hash (without the leading #) from `event.detail.route`. The installable TSX and
JSX versions are equivalent, and both release their listeners, observers,
and animation work when unmounted.

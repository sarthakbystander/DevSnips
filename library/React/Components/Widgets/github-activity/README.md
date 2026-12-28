# GithubActivity

A responsive 52-week GitHub contribution heatmap rendered on a single `<canvas>` element with live API fetching, `localStorage` caching, hover day inspection, and customizable color presets / hex accent colors. Defaults to `SurajDobar` and adapts to DevSnips `--ds-*` light/dark tokens.

## Requirements

- **React** 18+
- **Tailwind CSS**

## Usage

```tsx
import { GithubActivity } from "./code";

export function ProfileSection() {
  return <GithubActivity username="SurajDobar" accentColor="#8B5CF6" />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `username` | `string` | `"SurajDobar"` | GitHub username to fetch contributions for |
| `profileUrl` | `string` | `https://github.com/{username}` | Link target for the `@username` badge |
| `title` | `string` | `"GitHub Activity"` | Section heading |
| `initialData` | `ContributionCalendarData` | — | Optional SSR or static fallback data |
| `cacheTtlMs` | `number` | `7200000` (2h) | Client-side `localStorage` cache duration |
| `colorPreset` | `"violet" \| "emerald" \| "sky" \| "amber" \| "rose"` | `"violet"` | Preset accent color |
| `accentColor` | `string` | — | Custom hex color (e.g. `"#8B5CF6"`), overrides `colorPreset` |
| `className` | `string` | `""` | Additional classes on the outer `<section>` |

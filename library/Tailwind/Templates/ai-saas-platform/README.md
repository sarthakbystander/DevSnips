# AI SaaS Platform — Nexus AI (Obsidian Ember)

An eleven-page (+ interactive preview gallery) Tailwind CSS SaaS template crafted for AI infrastructure startups. Built with **precompiled Tailwind CSS v3.4.17**, vanilla HTML, bespoke local imagery (`assets/images/*.jpg`), and scoped vanilla JS. Zero frameworks, zero runtime CDN CSS.

## Design System

- **Palette:** Obsidian void (`#050403` / `#080605`), translucent glass surfaces with hairline specular top rims, warm bone typography (`#F5F2EE`), and a single molten-ember accent ramp (`#FF7828` → `#D94F14`).
- **Typography:** `Plus Jakarta Sans` (display, optical tight tracking), `Inter` (body), `JetBrains Mono` (code & `tabular-nums` telemetry).
- **Motion & Accessibility:** Instant pointer-down response (`scale(0.97)`), Apple fluid-interface easing curves (`--ease-out`, `--ease-sheet`, `--ease-spring`), recessed workspace modal sheet, plus `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more` fallbacks.

## Pages

| # | Page | File |
|---|---|---|
| 01 | Homepage | `pages/index.html` |
| 02 | Features | `pages/features.html` |
| 03 | Integrations | `pages/integrations.html` |
| 04 | Pricing | `pages/pricing.html` |
| 05 | Customers | `pages/customers.html` |
| 06 | Blog | `pages/blog.html` |
| 07 | Blog Article | `pages/blog-post.html` |
| 08 | Documentation | `pages/docs.html` |
| 09 | Dashboard | `pages/dashboard.html` |
| 10 | Login | `pages/login.html` |
| 11 | Sign Up | `pages/signup.html` |
| 12 | Template Gallery | `preview.html` |

## Rebuild Tailwind CSS

```bash
npx --yes tailwindcss@3.4.17 --input nexus-input.css --config tailwind.config.js --output tailwind.css --minify
```

## Serve locally

```bash
python3 -m http.server
# open http://localhost:8000/Tailwind/Templates/ai-saas-platform/preview.html
```

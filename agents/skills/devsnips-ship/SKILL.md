---
name: devsnips-ship
description: "Use as a pre-ship gate before merging, deploying, or announcing a web UI change: build, typecheck, lint, tests, links, metadata, accessibility, performance, responsive checks, security basics and rollback. Produces a clear go / fix-first / block verdict with evidence. Works for humans and agents with or without AI. Trigger for 'ready to ship', 'run the ship gate', 'preflight this release', 'launch checklist', or 'final QA'."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: workflow
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Ship

Shipping is a claim that the change works for real users. This skill is the gate
between "I think it works" and "here is the evidence." It returns one of three
verdicts: **ship**, **fix_first**, or **block**. It never turns a red check green
with optimism.

## When to use

- Before merging a UI feature, redesign, template, or dependency update.
- Before deploying to production or publishing a release/announcement.
- When a release feels rushed and you need a short, honest checklist.
- Pair with `devsnips-audit` (defects) and the MCP `ship-gate` decision plugin.

## The gate

Run every stage. Record pass / fail / not run. A stage that is not run is not a pass.

### 1. Static checks

```bash
# Use the project's own scripts; examples:
npm run build      # or pnpm/yarn/astro/build
npm run typecheck  # tsc --noEmit or framework equivalent
npm run lint
npm test
```

- Build succeeds with zero errors. Read the output; do not trust exit silence alone.
- Type errors are fixed, not suppressed with `any` or `@ts-ignore` without a comment.
- New warnings are reviewed; no secrets or debug logs in the diff.
- Lockfile changes are intentional.

### 2. Change review

- Diff matches the task; no unrelated refactors or accidental formatting churn.
- No leftover `TODO`, `console.log`, commented-out code, or placeholder copy.
- Feature flags/defaults are what you expect in production.
- If a DevSnips resource was installed, verify the five installation checks from the
  `devsnips` skill (exit success, destination exists, expected files, correct resource,
  no unexpected files).

### 3. Links and routes

- Internal links resolve; external links open with `rel="noopener noreferrer"`.
- No 404s on primary navigation, CTAs, footer links, or the new route.
- Redirects and trailing slashes follow the site convention.
- `sitemap`/`robots`/canonical tags still point to the right base URL.

### 4. Metadata and sharing

- `<title>` and meta description are specific to the page; one `<h1>`.
- Open Graph and Twitter card images exist and load; canonical URL is absolute.
- Structured data (JSON-LD) validates if present.
- Favicon, theme color, and language attribute are present.

### 5. Accessibility (must be evidence-based)

- Keyboard-only run of the primary flow completes; focus is always visible.
- Contrast checks pass for body and large text; inputs have labels; icons have names.
- Screen-reader smoke test on the changed surface if possible.
- `prefers-reduced-motion` respected; no layout shift from motion or fonts.
- Run `devsnips-audit`; blockers or majors open mean fix first or block.

### 6. Performance

- Page weight budget: define before measuring (e.g. <= 300KB JS gzipped for a content
  page; <= 150KB for a component demo). Measure the built output, not dev mode.
- Images are sized, compressed, lazy-loaded below the fold, and use modern formats.
- Fonts are subset/limited; no render-blocking third-party scripts without consent.
- LCP under 2.5s and CLS under 0.1 on a throttled mobile profile if measurable.
- No iframe or heavy embed loads before it is needed.

### 7. Responsive and cross-browser

- Check 320, 375, 768, 1024, 1440 widths.
- No horizontal scroll, clipped text, or overlapping controls.
- Test in Chromium and at least one other engine (Firefox or WebKit) for the changed UI.
- Touch targets are >= 44px; menus close properly.

### 8. Security and robustness

- No secrets, API keys, or tokens in client bundles or the diff.
- User input rendered safely (framework escaping; no dangerous `innerHTML` with input).
- External links and embeds use safe rel/attributes.
- Error boundaries or 404 pages are in place; failures do not expose stack traces.
- Analytics/telemetry changes respect consent and do not log personal data.

### 9. Rollback and observability

- You know how to revert: previous deploy, revert commit, or feature flag off.
- No irreversible data migration without a backup and tested down path.
- The team knows what to watch after release (errors, key page, console) and who
  responds if it breaks.

## Verdict rules

- **block:** any security issue, broken build, data-loss risk, or a blocker-level
  accessibility defect is confirmed.
- **fix_first:** any stage failed, was skipped without justification, or an
  unverified claim remains. List exactly what must close.
- **ship:** every stage passed with evidence, risk is low, rollback is known.

Use `devsnips-mcp` `decide` with plugin `ship-gate` to record the verdict:

```json
{
  "plugin": "ship-gate",
  "state": "Build passes, keyboard audit passed, links checked, performance 180KB JS. Tests unverified.",
  "context": {}
}
```

The plugin returns `action`, `risk`, `ready`, and a summary. With no model available
it uses a deterministic heuristic; with `useModel: false` it never touches the network.

## Without AI

Copy the stages into the pull request or release checklist and record evidence links
for each pass. A checked box without a command output, screenshot, or URL is not
evidence.

## Output format

```md
## Ship gate: <change>
Verdict: SHIP | FIX FIRST | BLOCK
| Stage | Result | Evidence |
| --- | --- | --- |
| Static checks | PASS | `npm run build` exit 0 |
| ... | ... | ... |
Open items to close: ...
Rollback: ...
```

# Changelog

## 2026-12-22

### Changed
- Added client logos to MCP setup and grouped the tool reference by task, with color cues and explicit Cloud and Local availability.
- Redesigned the DevSnips MCP page with client-specific cloud setup, a copyable endpoint, local Python configuration, and examples for page planning, CSS token extraction, and UI review.

## 2026-12-21

### Changed
- Documented hosted and local MCP setup, tool usage, offline behavior and troubleshooting. The Python 0.2.0 release is available on PyPI.

### Added
- Added `plan_page`, `extract_design_system`, `review_ui` and `get_skill` to the local Python MCP (0.2.0). The package includes the skill guides and a fallback planning index for offline use. CSS and HTML analysis runs on the user's machine.
- Added three free tools to the remote MCP. `plan_page` selects components for one stack, `extract_design_system` finds reusable CSS tokens and `review_ui` checks markup, color contrast and measured overflow.
- Added a free, read-only remote MCP at `https://mcp.devsnips.site/mcp`. Agents can search the library, browse families, read source files and load complete skill guides without installing DevSnips locally.
- Added an upstream snapshot build and tests for the Cloudflare Worker. The local Python MCP remains available for offline use and decision plugins.

## 2026-12-20

### Added
- Added five standalone UI skills for matching references, fixing overflow, improving typography, pairing theme colors and handling asynchronous states. All five are available through `list_skills` and `skill-router`.

### Fixed
- Updated MCP registry tests to check the actual variant count against registry metadata after library curation. Removed the outdated inventory claim from the README.

## 2026-12-19

### Changed — section audit and preview contrast
- Added `docs/SECTION_CURATION_AUDIT.md`, documenting the section-family audit across Vanilla, Tailwind CSS, and React. The audit identifies Tailwind style-only repetitions while retaining React and Vanilla variants that represent different compositions or behaviors.
- Fixed the Tailwind `Stats/editorial` source and preview to remain readable when the preview shell switches to dark mode by adding matching dark text and border tokens to both files.

### Removed — duplicate Tailwind section skins
- Removed 164 Tailwind section leaves that repeated the same section concept only to apply a different visual skin: 140 from the ten 15-skin families, 22 from the reviewed three-skin multi-concept families, and two extra `SaaS/pricing-table` skins.
- Retained one canonical `minimal` reference for the ten broad families and one canonical `vercel` reference for the reviewed multi-concept families. Specialized SaaS concepts with only one implementation remain available.
- React’s 56 section leaves and Vanilla’s 65 section leaves were retained because their variants represent meaningful layout, behavior, interaction, or section-pattern differences.

### Removed — duplicate React variants
- Removed 127 React component variant folders whose JSX/TSX production sources were identical after comment normalization, keeping one canonical base implementation in each affected family: Accordion, Alerts, Breadcrumbs, Calendar, Cards, DatePicker, Dialogs, Dropdowns, FormFields, Navbar, Pagination, Sidebar, Tables, Tabs, and Tooltips.
- This removes labels that implied distinct behavior (`with-error`, `with-actions`, `mobile`, `sticky`, `sortable`, and similar) when the shipped source did not implement any difference. Variants with actual source differences remain available.

### Removed — low-value Vanilla component demos
- Removed 12 entries from `Vanilla/Components/Other` that were static page-layout examples, isolated native-element lessons, or decorative one-off mock widgets: `blockquote-citation`, `centered-website`, `diagonal-background`, `fieldset-legend`, `glowing-icon`, `meter-element`, `mixed-column-layout`, `output-element`, `semantic-layout`, `sticky-notes`, `text-with-background-image`, and `weather-widget`.
- Kept reusable interaction and content patterns in the family, including galleries, navigation helpers, media patterns, timelines, accessibility controls, and password visibility.
- Removed six additional low-value entries: `code-block`, `corner-ribbon`, `device-mockups`, `parallax-scrolling-effect`, `range-slider`, and `skill-bar`.
- Removed three legacy `Other` entries that relied on old Font Awesome/Bootstrap-era conventions: `media-object`, `social-media-icons`, and `sticky-social-bar`.
- Added `docs/COMPONENT_CURATION_AUDIT.md` with the current evidence, removal policy, and verification record.

## 2026-12-16

### Changed — UI/UX Overhaul, Live Showcases & Responsive QA across Vanilla, Tailwind, and React
- **Vanilla Components (`126`) & Sections (`65`)**:
  - Upgraded components with concentric double-bordered framing (`R_outer = R_inner + padding`), 1px top-edge specular bevels (`inset 0 1px 0`), recessed inner wells, and high-contrast monochrome actions.
  - Fixed section spacing, padding, alignment, and contrast across `library/Vanilla/Sections/`, plus Light/Dark theme toggling in `components-showcase.html` and `sections-showcase.html`.
- **Tailwind Components (`259`) & Sections (`200`)**:
  - Regenerated all `259` Component and `200` Section `preview.html` wrappers as clean, standalone, component/section-only Tailwind CDN pages (no outer navbar/description shell) with style-matched Light (`#fafafa`) and Dark (`#0a0a0b`) canvas pairing across all 16 styles (9 dark-canvas styles, 7 light-canvas styles).
  - Redesigned all `135` templated Tailwind Sections (`404`, `Stats`, `FAQ`, `Testimonials`, `Blog`, `Newsletter`, `Contact`, `Team`, `Logos` × 15 styles) with concentric bezels, editorial/glass/neo-brutalist/soft-ui architectures, `tabular-nums`, accessible `<details>`/`aria-live` controls, and style-matched micro-animations (`cyber` scan-beam + 2×2 matrix pulse, `futuristic` UI-generation scan + shimmer, `prefers-reduced-motion` guards).
  - Fixed `library/Tailwind/Sections/index.html` (`fetch('../../../snippets-index.json')`, `Open Live Showcase →`, `?category=` deep links) and built `library/Tailwind/Components/components-showcase.html` and `library/Tailwind/Sections/sections-showcase.html` with `Desktop / Tablet / Mobile` viewport switcher, Light/Dark toggle, category filters, search, `COPY`, and `OPEN`.
  - Fixed visual overlap, centering, and padding issues across `AI-Product/ai-chat-interface/*`, `Developer/command-palette/*`, `Marketing/hero-landing/sharp-glassmorphism`, and `SaaS/bento-showcase/sharp-glassmorphism`.
- **React Components (`313`) & Sections (`56`)**:
  - Fixed broken `../../snippets-index.json` fetches in `library/React/Components/index.html` and `library/React/Sections/index.html`, added `Open Live Showcase →` links, and wired family cards to filtered showcases.
  - Built `library/React/Components/components-showcase.html` and `library/React/Sections/sections-showcase.html` with `data-theme` Light/Dark sync, `Desktop / Tablet / Mobile` viewport switcher, `COPY` (`code.tsx`), and `OPEN` (`preview.html`).
  - Fixed mobile horizontal overflow in `Comparison/minimal`, `Comparison/neo-brutalist`, `Selects/select-with-error`, and `Selects/select-with-success`.
- **Docs**: Updated `CHANGELOG.md`, `docs/theming.md`, and `library/Tailwind/Components/STYLE_TOKENS.md`.

## 2026-12-13

### Added — Kits: curated installable bundles (`kits/`, `kits-index.json`, `npx devsnips add kit`)
- **A new `kits/` layer** that packages existing `library/` resources around a single outcome by canonical ID. **Zero source duplication:** each `kits/<slug>/kit.json` only references IDs that already exist in `snippets-index.json`; no resource source lives under `kits/`.
- **Manifest contract** `kits/_schema.json` (JSON Schema 2020-12, `additionalProperties: false`): `id` (`kit-<slug>`), `slug`, SemVer `version`, `technology` ∈ `react`/`tailwind`/`vanilla`, `outcome`, `description`, ISO `updated`, `groups[].resources` constrained to `^(React|Tailwind|Vanilla)/(Components|Sections|Templates)/`, kebab-case `tags`, optional `extras` and `partnership`. `tier` and `license` are `const` (`free` / `MIT`), so a paid kit cannot validate in this MIT repository.
- **Four kits shipped**, each with its own `README.md` and `AGENTS.md`: `vanilla-starter` (11 Vanilla sections → zero-dependency landing page), `tailwind-starter` (11 Tailwind sections → Vercel-inspired SaaS page), `monochrome-style` (10 Tailwind sections sharing one high-contrast monochrome language), `mailient-reports` (6 Vanilla email/print-ready report templates).
- **Tooling** in `scripts/kits/`: `validate_kits.py` (schema validation against `kits/_schema.json`, `snippets-index.json` ID resolution, `kits-index.json` consistency, `.zip` tracking rules) and `build_kits.py` (deterministic archives — sorted entries, `FIXED_ZIP_TIME` timestamps, per-file SHA-256 `manifest.json`, `all-kits.zip` + `SHA256SUMS.txt` with `--with-sha256`; regenerates `kits-index.json` with `--write-index`).
- **CLI**: `npx devsnips add kit <slug>` resolves the kit through `kits-index.json` and installs every referenced resource through the existing per-resource installer, printing the group/resource install plan and honoring `--dry-run` and `--force`; covered by `cli/test/kit.test.js`.
- **Publishing**: `.github/workflows/kits-release.yml` runs `validate.py` + `validate_kits.py`, builds the archives, and uploads them (plus `kits-index.json` and `SHA256SUMS.txt`) to a stable `kits` GitHub Release on `kits/**` or `library/**` pushes to `main`; archives are never committed.
- **Docs**: `docs/kits/overview.md` (concepts, consumption paths, kit table), `docs/kits/authoring.md`, `kits/README.md`, plus root `AGENTS.md` and `docs/index.md` routing so agents and humans can find the feature.
- **Verified**: `python scripts/kits/validate_kits.py` → `KITS VALIDATION PASSED - kits/, schema, and kits-index.json all consistent.`; `python scripts/tooling/validators/validate.py` → `VALIDATION PASSED`; `node --test` in `cli/` → 107 tests passing; `rebuild_index.py --check` up to date; `validate_indexes.py` → 1025 resources consistent.

### Released — `devsnips` CLI v1.3.0 on npm (`add kit`)
- **`npx devsnips@1.3.0 add kit <slug>` is live on the npm registry** (`latest` now 1.3.0, up from 1.2.0). The published tarball contains the kit resolver/installer path (`cli/src/commands/add.js`, `cli/src/registry/resolver.js`, `cli/src/utils/args.js`) that ships with this release.
- **Version bumped in both manifests**: `cli/package.json` 1.2.0 → 1.3.0, and `cli/package-lock.json` 1.1.0 → 1.3.0 (the lockfile had drifted at 1.1.0 through the previous release). `--version` reads the manifest at runtime, so no separate version constant to update.
- **`cli/README.md` (the npm package page) now documents kits**: `add kit` in the usage block and examples, a "Install a kit" section with the four slugs and what each ships, plus corrected `--force` / `--dry-run` notes (the page previously claimed files are never overwritten).
- **Verified against the live registry after publish**: `npx --yes devsnips@1.3.0 --version` → `1.3.0`; `add kit vanilla-starter --dry-run` resolved the kit from `kits-index.json` and printed the full 11-resource plan while writing nothing; a real `add kit mailient-reports` install wrote 6 resource directories under `./devsnips/vanilla/templates/mailient/` and recorded 6 entries in `devsnips/config.json`.
- **Note:** npm propagation lagged ~1 minute before `npm view devsnips version` reported 1.3.0; the publish itself succeeded immediately (tarball `devsnips-1.3.0.tgz`, 16 files, 16.5 kB).

## 2026-11-18

### Changed — CLI v1.2.0 release & test suite expansion
- **CLI flags `--force` and `--dry-run` added**: `devsnips add <path> --force` allows overwriting existing files; `devsnips add <path> --dry-run` resolves resources and reports planned filesystem writes without modifying disk.
- **CLI test suite**: Migrated to native Node test runner (`node --test`), added 103 offline unit and end-to-end integration tests using `DEVSNIPS_REGISTRY_URL` and `DEVSNIPS_RAW_BASE` environment overrides.
- **Ruff linter**: Configured root `ruff.toml` and pinned `ruff==0.16.8` in CI; resolved all 72 lint findings across `scripts/tooling/` and `scripts/qa/`.
- **Vanilla and Tailwind accessibility**: Removed inline `onclick` handlers, wired scoped event listeners, fixed token fallbacks to Swiss design tokens, and enforced no-inline-handlers validation in Tailwind markup.
- **Browser QA in CI**: Integrated Playwright browser QA into GitHub Actions under scheduled cron and `workflow_dispatch`.

## 2026-10-31

### Changed — `React/Templates/suna-ai-studio` (Suna Studio) full visual redesign: "Deep Current" cinematic dark
- **Complete shell redesign** modeled on a user-provided cinematic reference (Wan-style creative platform): slim left icon rail (Compose / Tracks / Library + a live Space status dot and 48 kHz label, replacing the full sidebar on desktop; the full session tracklist now lives in the mobile drawer as `SidebarContent`), a **centered serif display hero** ("Start with a *feeling.*", Instrument Serif with a single light-accent emphasis word), a **floating glass composer** (`rounded-[28px]`, `bg-surface/85`, `backdrop-blur-xl`), idea chips + preset pills, a wide **glass featured-track card**, and a **horizontal poster strip** of earlier session renders (compact `TrackCard` rewritten as a 4:5 artwork-filled poster tile with hover play + download/remove overlays, keeping every handler: play/select/download/rename/remove/copy).
- **"Deep Current" dark design system**: near-black blue canvas `#05070D` with layered radial "light through deep water" gradients (fixed attachment) + film-grain overlay, glass cards `#0D1322`, primary text `#EDF1FA`, luminous violet accent `#8B7CF6` (light-accent text `#C9BCFF`), near-black player `#030509`, paper-white action fill `#F2F5FF`. Implemented as a **token-value remap in `tailwind.config.ts` under the original token names** (paper = canvas, ink = primary text, cream = paper-white fill) so most components re-skinned automatically; `src/index.css` carries the matching dark `:root` vars, `color-scheme: dark`, dark dialog backdrops, light scrollbars, and dark slider defaults. `index.html` theme-color updated.
- **Inverted-usage fixes** on top of the remap: every former "solid dark pill" CTA (`bg-ink text-cream`) became `bg-cream text-night hover:bg-white` (skip link, Generate-track card, featured Listen button, NowPlaying CTAs ×2, drawer New-track button); artwork hover overlays switched from `bg-ink/…` to `bg-night/…` / `bg-white/…` (sidebar rows, poster tiles, NowPlaying, featured art button text now `text-night`); PlayerBar placeholder SunaMark cut color matched to the new night palette.
- **Functionality untouched** as required: Simple/Custom modes, editable lyrics, byte-exact preset/engine enums, duration slider, vocal upload + mix, generation lifecycle with honest states (`role="status"` card, real elapsed timer, quota messaging), players (bar/sheet), sliders, a11y (labels, aria-pressed, focus-visible, reduced-motion), session-only persistence.
- **Supporting artifacts updated**: `metadata.json` (`style: deep-current-cinematic`, `darkMode: true`, dark description + tags + feature line), template `README.md` + `AGENTS.md` design-system sections rewritten (including the two dark-mode class idioms — solid CTAs `bg-cream text-night`, artwork overlays `bg-night/…`), and `preview.html` fully restyled to the new shell (rail + centered hero + glass composer, dark config, its own deep-current gradients).
- **Verified**: `npm run typecheck` + `npm run build` (strict `tsc`) pass; Puppeteer checks — no horizontal overflow at 390/768/1024/1280/1440/1600 px, zero console errors, and visual confirmation of the hero/composer rail shell, Custom-mode panel, mobile drawer (light CTA pills on dark), and top bar/indexes regenerated (`rebuild_index.py` → 117 families / 1019 variants / 1855 styles; `build_resource_indexes.py` + `validate_indexes.py` OK).
- **Boundaries reported honestly**: re-generation against the live Space remains externally blocked for this IP — the anonymous ZeroGPU quota is still exhausted (`"You have exceeded your ZeroGPU runs limit. Authenticate with a Hugging Face token for more quota"`; the submit stream yields zero events), so the redesigned UI was verified with the honest idle/error states rather than a fresh render; the quota/cancel/retry paths were previously E2E-verified on 2026-10-23.

### Changed — accent review + living ocean backdrop (same-day iteration after first look-back)
- **The old violet accent read as the generic "AI gradient" look; it is replaced everywhere by a restrained ice-cyan ocean accent**: `accent #76CDE0`, light-accent text `#BCE7F2`, tinted chip bed `#0E1E28` (token-value remap; token names unchanged). Selection color, focus rings, sliders, brand mark, hero emphasis word, and preview.html follow. **Contrast correction that comes with cyan**: every accent fill now pairs with `text-night` instead of `text-white` (cyan + white text was ~2:1); the Generate CTA hovers to paper-white (`hover:bg-cream`), unifying the CTA language with the light pill.
- **A hand-built living ocean backdrop** replaces the flat gradient field: a fixed `.ocean-scene` layer under the app with five swaying god-rays (per-ray rotation/opacity/duration CSS vars), **a moonlit wave-crest texture layer** — thin white crest systems on transparency, procedurally drawn (deterministic seed) and mirror-collaged into a seamless tile shipped as one swappable asset at `src/assets/ocean-crests.png` (~0.5 MB), masked to fade with depth so tiling never reads; the user-supplied reference image could not be extracted as a file by the chat harness, so the committed texture is a generative rebuild in the same spirit and the layer points single-file at that PNG — dropping in any other texture re-skins it with zero CSS changes — plus two layers of drifting bioluminescent dust (repeating SVG motes rising at 140s/220s), breathing caustic light blobs, a depth vignette, and the film grain. Pure CSS/SVG + one texture asset — no network dependencies, honors `prefers-reduced-motion`, decorative only (never tied to audio or generation state). `preview.html` mirrors the changes (cyan accent, scene layer + crest texture).
- Docs/metadata updated to the ice-cyan values and the scene description; indexes regenerated and validators re-run (structure OK, links OK, agent-doc paths OK, `rebuild_index.py --check` up to date).
- Verified: strict build passes; Puppeteer — no horizontal overflow at 390/768/1280/1440 px, zero console errors.

## 2026-10-23

### Added — `React/Templates/suna-ai-studio` (Suna Studio, second React template)
- **A production-quality single-page React + TypeScript AI music studio wired to the live Suna AI public Hugging Face Space (`johanjomet/suna-ai-studio`) via `@gradio/client`** — no mock generation, no fake audio URLs, no fabricated progress: every visible state comes from a real request or an honest absence. The composer (Simple/Custom modes, idea chips, ⌘/Ctrl+↵) feeds the Space's live `/generate_suna_track` endpoint; results land in a session-only library with a Spotify-style near-violet player bar (play/pause, seek, ±10 s, volume, mute, MediaSession metadata), a full-screen mobile player sheet + session drawer, and telemetry/lyric sheets per track.
- **Adapted to the Space's brand-new API contract** (the Space owner deployed a new version mid-development; contract re-verified via `/gradio_api/info` + the Space's `app.py`): params `user_prompt, artist_preset, custom_lyrics, duration_sec, speed_mode, uploaded_vocal, vocal_mix`; six artist presets (Indila Chanson, Matushka Folk-Pop, Sia Power Ballad, Imagine Dragons Arena Rock, Shakira & Burna Boy Afro-Latin, Alok Slap House) stored with **byte-exact emoji enum strings** and their default songbooks; an editable lyrics editor that mirrors the Space's preset-refill behavior; a Turbo (8-step) / High-Fidelity SFT (16-step) engine radio; a 24–68 s length slider (step 4, default 60, mirroring the Space UI); optional sing-to-masterpiece vocal upload with a 0.30–1.20 vocal/band mix; returns `[mp3, wav, telemetry, lyricSheet]`.
- **Downloads prefer the Space's 48 kHz 16-bit WAV master**, falling back to the 320 kbps MP3 used for playback. Space temp-file URLs expire with the session, so tracks are deliberately session-only (rename / remove / clear / copy-prompt; nothing persisted).
- **Honest live states**: a real elapsed timer instead of a fake progress bar (Suna exposes no percentage), Space render errors (`[null, null, "⚠️ …", lyrics]`) surfaced verbatim, and quiet quota/close failures reported as what they are rather than blamed on the prompt.
- Template ships the full Vite project (29 source + config files, `package-lock.json`) plus `metadata.json`, `README.md`, `AGENTS.md`, and a self-contained `preview.html` in which generation is intentionally disabled with an explanatory ribbon (a pre-rendered demo asset was rejected as dishonest — Space temp URLs expire and the anonymous quota is finite).

### Fixed — adapter hardening for the Space's real failure modes
- **Dead cancellation unwound**: when the Space's anonymous ZeroGPU quota is spent, the queue closes the stream with **zero events** and a plain `for await` hangs forever, freezing the Cancel button. Every `job.next()` is now raced against the abort signal, and `job.return()` cleanup is fire-and-forget so cancellation can never be delayed by a dead stream.
- **Integer-always-assigned audio**: the generated track's `src` is now guaranteed to be set via a `loadedUrlRef` + `loadAudio()`/`forgetAudio()` lifecycle (verified: real playback, seek, volume/mute).
- **Error attribution**: a silently closed stream now reports "Suna's Space closed the request without starting a render. Its free anonymous GPU quota is likely spent…" instead of a misleading generic failure.

### Changed — React template manifests walk `src/**` recursively
- **`scripts/tooling/indexing/rebuild_index.py` now walks `src/` recursively** for React template file manifests (previously one level deep only per the 2026-09-06 description) so nested template code like `src/lib/` and `src/studio/` is indexed; the `components/`, `data/`, `sections/`, `styles/` parallel trees remain one-level.
- **Registry indexes regenerated by script** (never hand-edited): `snippets-index.json` now registers **117 families / 1019 variants / 1855 styles** with 2 React templates including Suna Studio; the specialized indexes (`agents/resources/indexes/*.json`) carry the full entry with its `npx devsnips add React/Templates/suna-ai-studio` install line. Human browse pages fetch `snippets-index.json` at runtime and pick the template up automatically.

### Verified
- `npm run typecheck` + `npm run build` (strict `tsc` + `vite build`) pass; browser E2E (Puppeteer) passes: empty-prompt validation, custom-mode preset/lyrics/engine controls, real-queue honest error states, cancel unwind + generate re-enable, Retry firing a second `queue/join`, lyrics-edit preservation, mobile sheet/drawer, no console errors, no horizontal overflow 390–1440 px; an earlier run against the previous Space version verified real playback (28 s track), seek, volume, and MediaSession.
- `python scripts/tooling/validators/validate.py` → `VALIDATION PASSED - architecture, metadata, and index all consistent.` (Vanilla quality bar: 191 components, 0 required failures); `check_md_links.py` OK (1025 files); `check_agent_doc_paths.py` OK (421 refs, 30 files); `rebuild_index.py --check` → `Index is up to date`; `validate_indexes.py` → 1019 resources consistent; 40-test Python tooling suite OK; CLI `npm test` exit 0.
- **CLI install mechanics verified via a local registry-mirror harness** (the `node:https.get` transport monkeypatched to serve files from disk; CLI code untouched): `npx devsnips add React/Templates/suna-ai-studio` resolves through the real registry and installs all files byte-identical into a scratch project.
- **Boundaries reported honestly**: live re-generation against the new Space version is currently blocked externally — the anonymous ZeroGPU quota for this IP is exhausted (`"You have exceeded your ZeroGPU runs limit. Authenticate with a Hugging Face token for more quota - https://huggingface.co/settings/tokens"`; the submit stream yields zero events). The published registry still serves the old index until push (the CLI pins `raw.githubusercontent.com/.../main/snippets-index.json`); this work is committed locally as `b25ce01c` and **not pushed**.

## 2026-09-27

### Removed — the `website/` publishing surface and its remaining tooling
- **The generated static site no longer exists as a repository surface.** The `website/` tree itself was deleted in `58712cbf`; this change retires the tooling and documentation that produced and described it. Deleted: `scripts/tooling/generators/gen_site.py` (the site generator), `scripts/tooling/generators/style_extra.css` (its brand stylesheet), and the gallery harnesses `scripts/qa/resources/test_react_nav.py` / `test_tailwind_nav.py`.
- **Docs reconciled with the removal.** `AGENTS.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `agents/resources/*.md` (`architecture.md`, `conventions.md`, `indexing.md`, `qa.md`, `frameworks/tailwind.md`), 21 pages under `docs/`, and `integrations/mcp/implementation_plan.md` no longer describe `website/`, `llms.txt`, `llms-full.txt`, `search-index.json`, `sitemap.xml`, `gen_site.py`, or the nav-page harnesses. `agents/resources/architecture.md` lost its `website/` section and now names only `devsnips/` as the generated-and-uncommitted path.
- **Query surfaces unchanged.** The registry (`snippets-index.json`), the per-type indexes (`agents/resources/indexes/*.json`), the CLI, and the MCP server are untouched; discovery now goes through those rather than the removed site digests.
- **Verified:** `validate.py` prints `VALIDATION PASSED - architecture, metadata, and index all consistent.`; `check_agent_doc_paths.py` resolves every reference (420 checked, 36 files); the 40-test tooling suite and `validate_indexes.py` pass.


## 2026-09-24

### Added — CI, Markdown link checker, and agent-doc path checker
- **GitHub Actions CI** (`.github/workflows/ci.yml`) now enforces the documented validation gates on every push to `main` and every pull request, in three jobs: library structure/indexes (`validate.py`, Python tooling unit tests, `rebuild_index.py --check`, `validate_indexes.py`), documentation (`check_md_links.py`, `check_agent_doc_paths.py`), and CLI (`npm test`). Previously validation ran only when a human or agent remembered to run it.
- **Markdown link checker** (`scripts/tooling/validators/check_md_links.py`) resolves every relative Markdown link target in the repository and fails on a missing path — and now also verifies `file.md#fragment` anchors against a real heading slug (GitHub-style, including duplicate-heading `-1` suffixes) — catching rotted cross-links between resource READMEs and token docs.
- **Agent-doc path checker** (`scripts/tooling/validators/check_agent_doc_paths.py`) validates path-like backticked references in agent-facing docs (`agents/resources/*.md`, `library/**/AGENTS.md`, `integrations/mcp/**/*.md`); supports fenced-code stripping and `<!-- path-check: ignore-start -->` / `ignore-end` regions for intentionally non-resolving paths. Extending the scope caught and fixed stale pre-reorg script paths (`scripts/validate.py`, `scripts/qa_vanilla.py`, `scripts/_qa_template.py`, `_gen/…`, `scripts/qa/…`) shipped in 19 template `AGENTS.md` files and several library/docs pages.
- **Python tooling unit tests** (`scripts/tooling/tests/`) cover the indexer's deterministic ordering/leaf detection, the Markdown link + anchor checker, the agent-doc path checker, and the duplicate-ID classifier; CI runs them.
- **Docs reconciled with the repository**: removed stale "no CI" claims across `AGENTS.md`, `agents/resources/*.md`, and `docs/**`; the `architecture.md` ledger now lists only the remaining genuine gaps; `docs/reference/directory-structure.md` no longer claims `website/` and `devsnips/` are committed; the `docs/machine-readable/overview.md` pipeline section no longer cites a removed fourth script; removed the orphaned skill `assets/eval_review.html` (its `generate_review.py` was already deleted); fixed 39 broken Markdown links.

## 2026-09-08

### Added — `AGENTS.md` required for every template
- **Standardized `AGENTS.md` across all templates**: every template under `Tailwind/Templates/`, `React/Templates/`, and `Vanilla/Templates/` now ships a root-level `AGENTS.md` — template-specific instructions for AI coding agents working with, modifying, extending, or adapting that template. 10 created for Tailwind templates (`ai-saas-platform`, `atlas-analytics`, `baseline-conference`, `devsnips-store`, `krat-adventure`, `meridian`, `northline-atelier`, `quiet-place`, `stratum`, `vesper`), 1 for the React template (`spray-art-school`), and 1 for the Vanilla `html5-boilerplate` (which previously had none).
- **Vanilla `agent_instruction.md` renamed to `AGENTS.md`** — the 7 existing template agent-instruction files were renamed (and their headings updated) to the universal `AGENTS.md` name, keeping their template-specific content.
- **Validator enforcement**: `scripts/validate.py` gains a structural `check_template_agents()` — it fails validation when any template under the three `Templates/` trees is missing an `AGENTS.md` (or has an empty one). `_gen/rebuild_index.py`'s cross-validation gains the same rule,so regenerating the index refuses to write when a template lacks `AGENTS.md`.
- **Index regenerated** (`python3 -m _gen.rebuild_index`): every template's `files` manifest now includes its `AGENTS.md`; stats unchanged (116 families / 1018 variants / 1854 styles).
- **Docs updated**: `docs/COMPONENT_STRUCTURE.md` (template structure diagram + standard-files table + requirement paragraph), `docs/CONTRIBUTING.md` (new "Template structure" section + contributor checklist item), `docs/PULL_REQUEST_TEMPLATE.md` (checklist item), and root `AGENTS.md` (Vanilla Templates layout + `AGENTS.md` section reflect the universal requirement.
- **Verified**: `python3 scripts/validate.py` passes (0 problems; Vanilla quality bar: 191 components,  0 required failures); the validator and index generator both flag a missing `AGENTS.md` when simulated (exit 1 for validation).

## 2026-09-06

### Changed — Repo-wide naming, file, and folder consistency pass
- **Folder naming normalized to the documented conventions** (kebab-case variant/dir slugs; PascalCase family dirs where words appear) across all three tech trees:
  - Tailwind `Components/Cards/`: stripped `NN-` numeric prefixes from all 33 variant folders (`01-profile-card` → `profile-card`, etc.), matching their metadata slugs.

  - Tailwind `Components/Buttons/`: kebab-cased the 15 Title-Case-with-space style-group folders (`Basic Button` → `basic-button`, `3D Button` → `3d-button`, `Floating Action Button` → `floating-action-button`, etc.)
 
  - Vanilla `Components/Navigation/`: flattened the legacy PascalCase sub-family buckets (`Breadcrumb/Menu/Navbar/Other/Pagination/Sidebar`) into 13 flat kebab variant folders, mirroring the Tailwind Navigation layout; normalized each leaf's `component`/`family` metadata to `navigation`.
  - Vanilla `Templates/`: kebab-cased the 4 Title-Case-with-space template folders (`Agency` → `agency`, `Documentation Site` → `documentation-site`, `Job Board` → `job-board`, `SaaS Dashboard` → `saas-dashboard`); folders now match their metadata slugs.
  - React `Templates/`: removed the redundant `Agency/` wrapper — `spray-art-school` now sits flat under `React/Templates/`, matching the Tailwind/Vanilla template trees.

  - Tailwind `Sections/`: Pascal-cased the 6 multi-concept section family dirs (`ai-product` → `AI-Product`, `app-ui` → `App-UI`, `developer` → `Developer`, `marketing` → `Marketing`, `premium-visual` → `Premium-Visual`, `saas` → `SaaS`); `_gen/rebuild_index.py` maps updated to match.
- **Stray family-root files removed**: `Tailwind/Components/Buttons/index.json` + `Tailwind/Components/Navigation/index.json` (stale hand-written manifests, unused by tooling), family-root `README.md` files (Buttons/Input/Navigation), and 4 `.gitkeep` markers in non-empty dirs.
- **Gallery doc renamed**: `Vanilla/Sections/sections-gallery.README.md` → `sections-gallery.md`.
- **Curated styles data preserved**: added `styles` arrays to 33 Cards metadata (from the old index), and `rebuild_index.py` now reads a metadata `style` **or** `styles` field so regenerating no longer drops curated styles on Input/Buttons/Cards.
- **Vanilla Navigation quality-bar gap closed**: flattening surfaced 2 pre-existing demos (`circular-menu`, `hamburger-menu`) that were previously classified as non-interactive family (`Menu`); converted both to native `<button role>`/aria controls (`circular-menu` items → real `<button type="button" aria-label>`; `hamburger-menu` → real toggle `<button aria-expanded aria-label>` with button resets). `scripts/validate.py` passes (0 problems; Vanilla quality bar: 191 components, 0 required failures).
- **Index paths rewritten in place** (preserving every curated family/variant field); README `cd` lines and AGENTS.md template path references updated. `scripts/validate.py` passes.

### Changed — React content indexed and validated like Tailwind/Vanilla
- **`_gen/rebuild_index.py` now scans the React trees**: `React/Components/`,
  `React/Sections/`, and `React/Templates/` are first-class content trees with
  the same three-type `component`/`section`/`template` model. React component
  and section families keep their on-disk folder display names; the React
  template keeps its authored metadata name. A `reactByType` stat is emitted
  (`{component: 293, section: 56, template: 1}`) and React template file
  manifests include the `src/` (+ `components/`, `data/`, `sections/`,
  `styles/`) one-level-deep project trees, mirroring the `pages/` manifest.
- **`scripts/validate.py` now validates React identically to Tailwind/Vanilla**:
  metadata JSON validity, `type`-vs-bucket conformance, leaf file requirements
  (`code.tsx` + `preview.html` for React components/sections), index-vs-disk
  coverage for all three trees, and duplicate-ID reporting across all three
  technologies. `snippets-index.json` registered all React content: 36 React
  families / 350 variants across the three types.
- **React navigation pages added** (mirroring the Tailwind hub):
  `React/index.html` landing with Components / Sections / Templates discovery
  cards, `React/Components/index.html`, `React/Sections/index.html`, and
  `React/Templates/index.html` — each fetches `snippets-index.json`, filters by
  `tech: "React"`, renders family cards linking to the first variant's
  `preview.html`, and carries the shared no-flash dark mode, skip link,
  `:focus-visible` rings, `prefers-reduced-motion` guard, and responsive grid.
  Root `index.html` React card updated from "reserved / coming soon" to a live
  card linking to the React hub.
- **New `scripts/test_react_nav.py`**: Playwright overflow + console-error +
  card-render validation at 375/768/1280 px across the four React nav pages
  (all pass; all card links resolve to existing previews).
- Docs updated: `README.md` (React hub + 1000+ variant / 19 template badges),
  `COMPONENT_STRUCTURE.md` and `CONTRIBUTING.md` (React is no longer
  "reserved"), `AGENTS.md` ("React not registered" notes replaced with
  registered-state phrasing).



## 2026-08-25

### Changed — Vanilla naming convention: `<slug>.html` → `code.html`
- **Renamed every primary HTML source file** in Vanilla Components (126) and Vanilla Sections (65) from `<folder-slug>.html` to `code.html`, aligning Vanilla variant folders with the Tailwind `code.html` convention. Each Vanilla variant folder now contains exactly `code.html` + `metadata.json` + `README.md`.
- **References updated**: Section README usage lines (`Copy the contents of ...`), `Vanilla/Sections/sections-index.html` gallery links (the `sections-showcase.html` srcdoc iframes inline their content and needed no change), `CONTRIBUTING.md`, `COMPONENT_STRUCTURE.md`, `AGENTS.md`, and the `_gen/migrate_vanilla.py` migration helper (rename destination).
- **Index regenerated** (`python3 -m _gen.rebuild_index`); `scripts/validate.py` passes (0 problems; Vanilla quality bar: 191 components scanned, 0 required failures).



## 2026-08-23

### Changed — Vanilla architecture: three first-class content types (Components + Sections + Templates)
- **Split `Vanilla/Components/` into `Vanilla/Components/` + `Vanilla/Sections/`**, mirroring the Tailwind three-type architecture. The 65 neo-brutalist website sections moved to `Vanilla/Sections/`: 15 families moved wholesale (Hero 10, Features 5, Logos 3, Statistics 3, Products 6, Pricing 4, Testimonials 4, Team 3, Process 4, Content 4, Gallery 3, FAQ 2, CTA 4, Contact 3, Footer 3) plus Navigation's 4 section variants (`navbar-simple`, `navbar-sticky`, `navbar-mega-menu`, `sidebar-navigation`). `Vanilla/Components/Navigation/` keeps the legacy navigation sub-families (Breadcrumb/Menu/Navbar/Other/Pagination/Sidebar + `scroll-to-top`).
- **Galleries moved** to `Vanilla/Sections/`: `sections-index.html`, `sections-showcase.html`, `sections-gallery.README.md`. Fixed pre-existing broken cross-links (`showcase.html` → `sections-showcase.html`, `index.html` → `sections-index.html`); relative section links work unchanged at the new location.
- **`type` field added to every Vanilla `metadata.json`** (parity with Tailwind): `type:"component"` (126), `type:"section"` (65, with `category:"components"` → `"sections"`), `type:"template"` (8 — the old page-structure values `single-page`/`multipage` were normalized to `template` per the Tailwind precedent; page counts remain in `pages`).
- **Tooling updated**: `scripts/validate.py` (Vanilla/Sections allowed + scanned, React/Sections still forbidden, `type` enforced + bucket-checked for Vanilla metadata too), `_gen/rebuild_index.py` (`VANILLA_TREES` gains `("Sections", "section", False)`, Vanilla/Sections→Components path fallback preserves curated family data, tech-aware section-family naming so Vanilla section families are never mislabeled "(Tailwind)", `stats.vanillaByType` added, stale-path + type validation extended to Vanilla), `scripts/qa_vanilla.py` (quality bar now scans both Vanilla trees).
- **Index regenerated** (`python3 -m _gen.rebuild_index`): 80 families / 663 variants / 1490 styles — Tailwind unchanged (39 families, 464 variants, identical path sets), Vanilla 41 families / 199 variants (`vanillaByType={component:126, section:65, template:8}`). Vanilla section families keep their curated names; the sections-side Navigation family is named **"Navigation (Sections)"** to disambiguate from the legacy `Vanilla/Components/Navigation/` family.
- Root `index.html` Vanilla card now links to `Vanilla/Sections/sections-index.html` and lists all three content-type chips (Components / Sections / Templates). `COMPONENT_STRUCTURE.md` updated to the three-type Vanilla layout. `scripts/validate.py` passes (0 problems; QA bar: 191 components scanned, 0 required failures).

## 2026-08-22

### Added — React DatePicker component family (10 variants)
- Added `React/Components/DatePicker/` — a compound, TypeScript-first, Tailwind-first date picker family. All 10 variants ship the standard `{code.tsx, code.jsx, preview.html, metadata.json, README.md}` asset shape with a single shared core (`date-picker/code.tsx` is the authored reference; the other 9 are derived by `_gen_react_datepicker.py` from `_gen_react_datepicker_registry.py`, header-neutralized equality enforced).
- Variants: `date-picker` (reference — controlled + uncontrolled), `date-picker-with-label` (root-rendered label/description/helper with real `htmlFor` + `aria-describedby`), `date-picker-range` (typed `DateRange`, hover preview, 2-month popover, incomplete state, clear), `date-picker-with-presets` (Today/Yesterday/Last 7/30 days/This month with `aria-current` tracking), `date-picker-with-disabled-dates` (weekend matcher + hold + min/max window), `date-picker-with-error` (real form validation: `role="alert"` + `aria-invalid` + describedby + hidden ISO input), `date-picker-month-year` (`defaultView="months"` + heading cycle + paged 12-year spans, no giant dropdown), `date-picker-with-footer` (`requireApply` staged draft + Today/Clear/Apply), `date-picker-date-time` (`withTime` hour/minute selects, ISO `yyyy-mm-ddThh:mm` form value), `date-picker-mobile` (CSS-only bottom sheet below `sm`, 44px cells, overlay dismissal).
- Compound primitives: `DatePicker` (root provider — value/open/month/constraints/locale/format), `DatePickerInput`, `DatePickerTrigger`, `DatePickerContent` (non-modal `role="dialog"` popover with viewport flip + `mobileSheet`), `DatePickerHeader`, `DatePickerCalendar`, `DatePickerFooter`, `DatePickerPresets`, `DatePickerToday`, `DatePickerClear`, `DatePickerApply`, `DatePickerTime`, `useDatePicker` — plus the exported typed date utilities.
- The calendar core is derived from the React Calendar family (local calendar dates, numeric day keys, constructor arithmetic, roving tabindex, `Intl` labels) — self-contained per the DevSnips snippet architecture; no date-library dependency.
- QA: `scripts/_qa_react_datepicker.py` (static shape/metadata/export-parity/shared-core, Node date utilities across DST timezones, full Playwright behavior per variant, dark mode/focus/reduced-motion/zero-overflow @ 375/768/1280) — 1738 checks passed. Audit: `_audit_react_datepicker.py` (shared-core equality + semantics + anti-AI + parity) passes. TSX strict-checked with `tsc` (typescript in /tmp/dsbuild, build-time-only). `python3 _gen_react_datepicker.py --check` drift-free. React is still not a registered technology in `snippets-index.json` (follow-up; `scripts/validate.py` passes).

## 2026-08-15

### Changed — Vanilla templates consolidation (quality over quantity)
- **Purged 9 off-brand / low-value Vanilla template folders** that fought the design language defined in `design-tokens.md` (glassmorphism, neon, gradients, purple/violet accents, decorative blobs, gradient-saas, cyber aesthetics):
  - `nft-web3-project` (Orbitron + glass + neon NFT aesthetic)
  - `portfolio-site` (4 styles — glassmorphism, cyber-neon, gradient-blob, dark-purple)
  - `startup-template` (3 styles — cyber-neon, soft-gradient)
  - `product-launch` (3 styles — gradient-saas, cyber-neon, playful-pastel)
  - `blog-landing-pages` (4 styles — cyber-neon, soft-pastel-blob, etc.)
  - `micro-saas-product`, `template-element` (low value / vague)
  - `Landing-Pages` (one-page-scrolling), `Standalone` (404 + coming-soon placeholders)
- **Renamed two keepers** to reflect their rebuilt editorial purpose:
  - `freelancer-portfolio` → `developer-portfolio`
  - `ai-tool-launch` → `product-launch`
- **Final Vanilla Templates lineup: 8 templates** (down from 20+): SaaS Dashboard, Documentation Site, Job Board, Agency, Developer Portfolio, Product Launch, Event Conference, HTML5 Boilerplate.

### Added — 3 rebuilt Vanilla templates (editorial minimal, `--ds-*` design system)
All three are **modular** (`pages/code.html` + `pages/style.css` + `pages/script.js` + self-contained `preview.html` that inlines CSS+JS), **light-default** with calm opt-in dark mode (no-flash pre-paint + persisted toggle), hairline 1px borders, small controlled radii, restrained shadows, single controlled blue accent, Inter + JetBrains Mono, IntersectionObserver scroll-reveal (reduced-motion safe), skip link + semantic landmarks + single `h1` + ARIA + `:focus-visible` + native controls throughout.
- **`Developer Portfolio`** (`developer-portfolio/`) — a personal, technical, editorial-minimal portfolio for a software / design engineer. Sections: header (brand mark, anchor nav, theme toggle, mobile drawer), intro (clamp() lead, status badge, metadata grid), selected work (project cards with index/role/year/stack tags), about (narrative + capabilities table + four-up stat row), notes (writing list), contact (channels list), footer. JS: theme toggle, mobile nav, scrollspy (`aria-current`), reveal. QA PASS: 0 overflow at 320–1920px, 0 console errors, interactions verified. ID `developer-portfolio-001`, related `[agency, documentation-site, product-launch]`.
- **`Product Launch`** (`product-launch/`) — a clean, restrained product launch / waitlist landing page for a dev-focused product (fictional "Linear Field"). Sections: header, hero + working waitlist card (name + email inline validation, simulated submission, success state, beta-capacity progress bar), social-proof logo row, three-column feature grid, four-step how-it-works, two-plan pricing teaser, single-open FAQ accordion (CSS-grid 0fr→1fr, ARIA), final CTA, footer. JS: theme toggle, mobile nav, FAQ accordion, waitlist form validation, reveal. QA PASS: 0 overflow, 0 console errors, FAQ single-open + waitlist validation/success verified. ID `product-launch-001`, related `[developer-portfolio, documentation-site, event-conference]`.
- **`Event Conference`** (`event-conference/`, rebuilt from the neon-gradient original) — a dense, structured single-track conference website (fictional "Field Notes Conf 2027"). Sections: header (brand + date, anchor nav), hero + live countdown card (days/hours/mins/secs, paused when tab hidden), about (highlights table + stat row), speakers grid (avatar initials), two-day schedule with ARIA tablist (roving tabindex, Arrow Left/Right/Home/End) + time-rail slot list, venue (details table), capped sponsor tiers, three-tier register panel, footer. JS: theme toggle, mobile nav, schedule tabs, countdown, reveal. QA PASS: 0 overflow, 0 console errors, tab switching + countdown + theme verified. ID `event-conference-001`, related `[product-launch, developer-portfolio, agency]`.

### Changed — HTML5 Boilerplate polished
- **`html5-boilerplate/pages/index.html`** rewritten from a bare 15-line skeleton into a minimal clean starter aligned with the design system: core `--ds-*` token foundation (semantic + accent tokens, fonts, radii, spacing, motion), light-default + calm opt-in dark mode via `[data-theme="dark"]`, no-flash pre-paint theme script, system-font stack (Inter + JetBrains Mono with fallbacks), box-sizing reset, `:focus-visible` ring, `prefers-reduced-motion` guard. No external dependencies. Updated `metadata.json` + `README.md`.

### Added — `agent_instruction.md` for AI adaptation
- Added a concise `agent_instruction.md` to **7 templates** (SaaS Dashboard, Documentation Site, Job Board, Agency, Developer Portfolio, Product Launch, Event Conference): what the template is, the design-system rules to follow, the file layout, how to adapt it (rebrand / swap content / add pages), explicit "do not" guardrails, and the quality bar to re-check. Each points back to `design-tokens.md` as the source of truth.
- Added **`Vanilla/Templates/_build_preview.py`** — a small reusable helper that inlines `pages/style.css` + `pages/script.js` into `pages/code.html` to regenerate a self-contained `preview.html` for any modular Vanilla template (referenced by the `agent_instruction.md` files).

### Added — `scripts/_qa_template.py`
- A Playwright QA harness for individual Vanilla templates: checks horizontal overflow at 320/375/768/1024/1280/1920px, console/page errors, and template-specific interactions (Developer Portfolio: theme toggle + reveal; Product Launch: FAQ single-open + waitlist validation/success; Event Conference: schedule tablist + countdown + theme). Used to verify the rebuilds.

### Verified
- `scripts/validate.py` PASSED (architecture, metadata, index consistent); Vanilla quality-bar scan: 191 components, 0 required-check failures.
- `node --check` on all new JS files passes; strict HTML5 validation (html5lib, 0 errors) on all rebuilt `code.html` + `preview.html`.
- Per-template Playwright QA PASS for developer-portfolio, product-launch, event-conference, html5-boilerplate (0 overflow, 0 console errors, interactions verified).
- Calm dark mode verified (computed styles): near-black `rgb(10,10,10)` bg, soft-white `rgb(245,245,245)` text, inverted primary button — no neon/purple, per `design-tokens.md` §42.
- **Regenerated `snippets-index.json`** via `_gen/rebuild_index.py`: **78 families, 662 variants, 1486 styles** (Vanilla 40 families / 199 variants [297 Components + 8 Templates]). Index matches disk exactly.
- **Updated `AGENTS.md`** Vanilla Templates section to the post-consolidation state.

## 2026-08-13

### Changed — Vanilla templates folder layout
- **Standardized every Vanilla template to the same folder shape** so all code files live under a `pages/` sub-directory and only `preview.html` + `metadata.json` + `README.md` (+ optional `assets/`) sit at the root:
  ```
  <Template>/
  ├── pages/              ← all the code files
  │   └── index.html      (single-page) | code.html + style.css + script.js (modular) | *.html (multi-page)
  ├── preview.html
  ├── metadata.json
  └── README.md
  ```
- **Single-page / multi-variant leaves** (24 folders: ai-tool-launch, event-conference, freelancer-portfolio, html5-boilerplate, micro-saas-product, nft-web3-project, template-element, + every style folder under portfolio-site / product-launch / startup-template / blog-landing-pages / Landing-Pages / Standalone): moved the original self-contained `preview.html` to `pages/index.html`; the root `preview.html` is now a thin full-viewport `<iframe src="pages/index.html">` wrapper so the preview still opens directly (no content duplication).
- **Modular templates** (Agency, Documentation Site, Job Board): moved `code.html` + `style.css` + `script.js` together into `pages/` (their relative `href="style.css"` / `src="script.js"` refs stay valid since all three move together); `preview.html` is already self-contained (inlined) so it is unchanged. Documentation Site's `assets/` stays at root and the moved `code.html` favicon ref was rewritten `assets/favicon.svg` → `../assets/favicon.svg`.
- **SaaS Dashboard**: the 30 page files already lived in `pages/`; only the self-contained `code.html` was moved there. `css/`, `js/`, `assets/` stay at root as shared resources referenced by the root `preview.html` gallery shell and the pages (via `../`).
- **Updated `_gen/rebuild_index.py`** `make_variant` to recurse one level into `pages/` so each Vanilla template variant's `files` manifest lists both root files (`README.md`, `metadata.json`, `preview.html`) and the one-level `pages/*` contents (prefixed `pages/`).
- **Regenerated `snippets-index.json`** via `_gen/rebuild_index.py` — index matches disk exactly (0 mismatches); totals unchanged (**89 families, 852 variants, 2014 styles**; Vanilla 51 families / 321 variants).
- **Updated `AGENTS.md`** with the canonical Vanilla template folder layout and per-template notes.

### Verified
- `scripts/validate.py` PASSED (architecture, metadata, and index all consistent). The single pre-existing duplicate-ID note (`feature-grid-neo-brutalism`) is unchanged by this work.
- `scripts/qa_vanilla.py` — 266 components scanned, 0 required-check failures.
- Strict HTML5 validation (html5lib) on the new wrapper previews + sampled moved pages passes; `node --check` on all moved JS files passes. (The SaaS Dashboard `preview.html` strict html5lib error pre-existed and that file was not modified.)

## 2026-08-12

### Added — Vanilla template
- **`Job Board`** (`Vanilla/Templates/Job Board/`) — a dense, structured developer job-board template. Modular files: `code.html` (links `style.css` + `script.js`) + `style.css` + `script.js` + `preview.html` (self-contained single-file preview inlining CSS+JS) + `metadata.json` + `README.md`. No `assets/` (text-logo avatars + inline SVG/emoji; Inter + JetBrains Mono via Google Fonts CDN). Single-page view switching: Jobs (search + location/type filters + category chips + paginated list), Job Detail (sidebar Apply/Save), Companies + Company Detail, Saved Jobs, Candidate (Profile / Applications status table / Saved). Scoped apply modal, toasts, mobile nav dropdown, mobile filter drawer. Built on the shared `--ds-*` token system (`design-tokens.md`); the original `--color-*` vocabulary is mapped onto `--ds-*` so the light-mode output is identical to the uploaded design. Opt-in calm dark mode (`prefers-color-scheme`), `prefers-reduced-motion` guard, generic `.hidden` utility. QA verified (Playwright) for both `code.html` and `preview.html`: 0 console errors, 0 horizontal overflow at 320/375/768/1024/1280/1920px, strict HTML5 valid (html5lib), `script.js` valid (node --check), interactions pass, light-mode computed styles match the original 1:1. ID `job-board-001`, slug `job-board`, source `DevSnips`, related `[saas-dashboard, documentation-site, agency]`.
- **Regenerated `snippets-index.json`** via `_gen/rebuild_index.py`: **110 families, 856 variants** (Vanilla now 51 families / 321 variants [297 Components + 24 Templates]). Index matches disk exactly (0 mismatches). Updated README.md + AGENTS.md authoritative counts.

## 2026-08-10 (architecture migration)

### Changed — Components + Templates architecture
- **Consolidated the repository to two content types per technology.** Each of `Tailwind/`, `Vanilla/`, and `React/` now contains only `Components/` and `Templates/`. Created `React/Components/` and `React/Templates/` (currently empty, reserved for future content).
- **Merged all Sections into Components.** Every former `Tailwind/Sections/` family (165 fifteen-style components across 11 categories, 33 multi-concept components across ai-product/app-ui/developer/marketing/premium-visual, and 18 SaaS components) moved to `Tailwind/Components/`. Every former `Vanilla/Sections/` Neo-Brutalist family (65 sections across 16 families) moved to `Vanilla/Components/`. Section metadata `category` updated `sections`/`Sections` → `components`/`Components`; IDs, slugs, names, and descriptions preserved.
- **Merged `Vanilla/Sections/Navigation/` into `Vanilla/Components/Navigation/`** (4 variants folded into the existing 24, now 28 variants).
- **Removed the standalone `Vanilla/Utilities/` (76 snippets) and `Vanilla/Resources/` (67 JS helpers) collections.** No existing component depended on them; no broken references remain.
- **Removed empty reserved dirs** `Tailwind/Sections/`, `Tailwind/Utilities/`, `Tailwind/Pages/`, `Vanilla/Tools/`.
- **Moved `Tailwind/Sections/STYLE_TOKENS.md`** to `Tailwind/Components/STYLE_TOKENS.md` (design-token reference for the section-style components).
- **Updated `_gen/` generator** (`generate.py`, `update_index.py`) to emit section-style components into `Tailwind/Components/` with `category: components`, preserving reproducibility.
- **Added `scripts/validate.py`** and **`_gen/rebuild_index.py`** (regenerates `snippets-index.json` from the filesystem, preserving curated family metadata by path match and cross-validating indexed == on-disk).
- **Regenerated `snippets-index.json`** from the migrated filesystem: **106 families, 846 variants** (Tailwind 59 families / 535 variants [526 Components + 9 Templates]; Vanilla 47 families / 311 variants [297 Components + 14 Templates]). Index matches disk exactly (0 mismatches).
- **Updated docs**: README.md, CONTRIBUTING.md, COMPONENT_STRUCTURE.md describe the new Components + Templates architecture and the recalculated counts.

### Notes
- Two pre-existing duplicate IDs (`feature-grid-neo-brutalism` across marketing/saas; `contact-form-001` across Forms/Contact and Contact) existed before the migration at their old locations and are preserved unchanged per the "preserve existing IDs" rule.

## 2026-08-10

### Fixed (repository-wide audit & sync)
- **Synced `snippets-index.json` to the actual filesystem.** The index was 253 items out of date (declared 90 families / 735 variants; actual 114 families / 988 variants). Regenerated `families[]`, `variants[]`, `variantsCount`, `stats`, and `technologies[].families` from on-disk `metadata.json`, preserving existing hand-curated descriptions/tags/searchTerms where present. All counts now match the disk exactly (0 mismatches).
  - **Tailwind Components:** Buttons recount fixed 15 → 58 (the index counted the 15 variant-group folders instead of the 58 leaf sub-variants). Total now 310 (was 267 in the index).
  - **Tailwind Templates:** added 3 missing templates (northline-atelier, krat-adventure, quiet-place). Total now 8.
  - **Vanilla Components:** recount fixed Forms 6 → 38, Navigation 8 → 24, Marketing 4 → 6, Accordions 5, Media 17. Total now 232 (was 182 in the index).
  - **Vanilla Sections:** confirmed 65 (was already correct).
  - **Vanilla Templates:** added all 14 (were entirely missing from the index).
  - **Vanilla Utilities:** added all 76 across Animations (33), Layout (22), Typography (10), Theming (7), Clipboard (3), Scrollbar (1) (were entirely missing).
  - **Vanilla Resources:** added all 67 JS helpers — Helpers (65), LocalStorage (2) (were entirely missing).
  - Recomputed stats: **114 families**, **988 variants**.

### Fixed (content quality)
- Reclassified 5 items under `Vanilla/Components/` whose `metadata.json` and `README.md` wrongly declared `category: utilities` despite living under Components with an `.html` file (css-toggle-switch, accordion-panel, image-slider, responsive-sticky-header-with-shadow, scroll-to-top). Now `category: components` with a matching `subcategory`, so path and metadata agree.
- Removed an empty placeholder file `Vanilla/Templates/product-launch/launchsite3.html` (0 bytes; unreferenced).

### Changed
- Updated `README.md` structure tree and family tables to the on-disk counts (Tailwind Components 267 → 310, Buttons 15 → 58; Vanilla Components 182 → 232) and documented the previously-missing Vanilla Templates (14), Utilities (76), Resources (67), and Tailwind Sections (216) and Templates (8).
- Corrected a stale `CHANGELOG.md` reference to a non-existent `devsnips/snippets/{html,css,js}-snippets` tree to point at the real `Vanilla/Components/`, `Vanilla/Utilities/`, and `Vanilla/Resources/` locations. *(These two standalone collections have since been removed in the 2026-08-10 architecture migration — see the entry above.)*

## 2026-08-05

### Added
- **Indexed all unindexed Tailwind and Vanilla components in `snippets-index.json`.** Registered 14 missing Tailwind `Input` variants (chat-input, credit-card, currency-input, cvv, email-input, expiration-date, markdown-editor, mention-input, otp-6-digit, phone-input, rich-text-editor, search-with-autocomplete, search-with-filters, url-input — Input now has 49 variants, was 35). Registered all 19 `Vanilla/Components/` families that were entirely missing from the index: Accordions (5), Alerts (2), Avatars (1), Badges (2), Buttons (14), Cards (15), Display (7), Dropdowns (1), Forms (6 subcategories), Loaders (8), Marketing (4 subcategories), Media (17), Modals (12), Navigation (8), Other (65), Ratings (3), Tables (4), Tabs (5), Tooltips (3). Added all 19 names to `technologies[].families` for Vanilla. Stats recomputed: **47 families** (was 28), **514 variants** (was 318), **520 styles** (was 324). All variant counts now match on-disk folders (0 out of sync).
- Added the **Tooltips** Tailwind component family with 6 production-ready variants: `basic-tooltip` (top-positioned with arrow, hover + focus), `directional-tooltip` (all 4 directions with auto-positioned arrows), `rich-tooltip` (title + multi-line description for form help text), `delayed-tooltip` (600ms show delay via CSS transition-delay, instant hide), `icon-tooltip` (icon-button labeling with `aria-label` + `role=tooltip`), and `status-tooltip` (status dots with success/warning/error/info themed tooltips). All variants are pure CSS — no JavaScript — and accessible via `role=tooltip` + `aria-describedby` and `:focus-visible` keyboard triggers.
- Added the **Progress** Tailwind component family with 6 production-ready variants: `linear-bar` (determinate/indeterminate/completed), `circular-spinner` (4 sizes, pure CSS), `skeleton-loader` (card + list shimmer with reduced-motion support), `segmented-stepper` (3-step checkout with interactive next/back), `step-progress` (vertical milestone timeline), and `upload-progress` (multi-file list with per-file bars and success transitions). Each ships the standard `code.html` / `preview.html` / `metadata.json` trio with `role=progressbar`/`status` + `aria-live=polite` accessibility.
- Added the **Toasts** Tailwind component family with 6 production-ready variants: `basic-toast`, `status-toasts` (success/error/warning/info), `action-toast` (inline Undo action with `onAction` callback), `stacked-toasts` (notification queue with dismiss-all), `persistent-toast` (countdown progress bar that pauses on hover), and `minimal-toast` (compact pill for terse "Copied!" feedback). Each variant ships the standard `code.html` / `preview.html` / `metadata.json` trio with `role=status`/`alert` + `aria-live=polite` accessibility.
- Registered the Toasts, Progress, and Tooltips families in `snippets-index.json` (`families[]` and `technologies[].families`).

### Fixed
- Synced `snippets-index.json` with the on-disk layout: registered 5 previously-missing Tailwind component families — **Accordions** (15 variants), **Cards** (40), **Dropdowns** (30), **Navigation** (35), and **Tables** (20) — pulling real names, descriptions, features, and tags from each variant's `metadata.json`. Added **Tabs** to `technologies[].families`. All 12 Tailwind families now appear in both `families[]` and `technologies[].families`.

### Changed
- Rewrote `README.md` structure tree and Component Families table to list all 12 Tailwind families (was only Buttons) and all 19 Vanilla/Components families (was a one-line summary).
- Updated `CONTRIBUTING.md` contribution flow to reference the real `Tailwind/Components/` and `Vanilla/Components/` paths (was pointing at a nonexistent `devsnips/snippets/` tree) and documented the three-file-per-variant convention.
- Recomputed index stats: **47 families** (was 21), **514 variants** (was 166), **520 styles** (was 172). Index now matches on-disk counts exactly.

## 2026-03-10

### Added
- Added new HTML snippets: modal dialog, accordion FAQ layout, pricing card, skeleton loader, and toast notification markup.
- Added new CSS snippets: dark mode variables, responsive grid system, animated hamburger menu, and focus-visible accessibility styles.
- Added new JS snippets: debounce utility, clipboard copy helper, local storage wrapper, form validator, and lazy image loader.
- Added `snippets-index.json` containing metadata for all snippet files.
- Added shared project config: `.editorconfig`, `.htmlhintrc`, `eslint.config.js`, and GitHub Actions lint workflow at `.github/workflows/lint.yml`.

### Changed
- Added standardized snippet header comments to existing snippet files in `Vanilla/Components/`, `Vanilla/Utilities/`, and `Vanilla/Resources/` where missing.
- Rewrote `README.md` with a clearer structure, usage guide, badges, and a full snippet table.
- Updated `CONTRIBUTING.md` with explicit code style rules, header templates, and a contribution checklist.
- Updated `PULL_REQUEST_TEMPLATE.md` with accessibility and cross-browser testing checks.

### Tradeoffs / Decisions for Maintainer Review
- Snippet descriptions in `snippets-index.json` are generated from filenames for consistency and maintainability; maintainers may want to manually curate descriptions over time.
- Workflow linting currently targets snippet directories only to avoid failures from demo/landing-page files with different structure.
- Existing snippet formatting was standardized by documentation and headers first; full per-file semantic and indentation normalization across all legacy snippets was not performed in this pass to keep changes reviewable.

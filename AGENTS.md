# DevSnips

An open-source, framework-agnostic frontend component library. UI resources are organized as design-system families across three technologies and three content types. This file is the AI-agent entry point: it tells you what you need immediately and where deeper knowledge lives.

## Purpose

- `library/` holds the canonical collection of copy-paste-ready UI resources — Components (reusable controls), Sections (full website regions), and Templates (complete sites) — in React, Tailwind CSS, and Vanilla HTML/CSS/JS.
- `cli/` installs any resource into a user project (`npx devsnips add <id>`) or a whole curated bundle (`npx devsnips add kit <slug>`).
- `kits/` holds curated, installable bundles that reference `library/` resources by canonical ID around one outcome — they never copy or own resource source.
- `agents/` is the AI layer: this documentation system, generated machine-readable indexes, and the `devsnips` skill.
- `scripts/` holds all tooling: structure validators, index generators, resource generators, kit packaging, and QA harnesses.

## Repository Map

| Path | Role |
|---|---|
| `library/<Tech>/<Type>/<Family>/<variant>/` | Canonical UI resources. Tech: `React` · `Tailwind` · `Vanilla`. Type: `Components` · `Sections` · `Templates` |
| `cli/` | Node CLI — implementation in `cli/src/` (commands in `cli/src/commands/`: `add.js`, `init.js`), suites in `cli/test/` |
| `integrations/mcp/` | Read-only MCP server (`devsnips-mcp`) exposing the library to AI agents; see `agents/resources/mcp.md` |
| `kits/` | Kit manifests — `kits/<slug>/kit.json` + `README.md` + `AGENTS.md`, contract in `kits/_schema.json`; references `library/` IDs only, no duplicated source |
| `agents/skills/devsnips/` | Published agent skill (`SKILL.md` + references) |
| `agents/resources/` | Deep agent documentation (routing table below) |
| `agents/resources/indexes/` | **Generated** specialized indexes — never hand-edit |
| `scripts/tooling/` | Validators (`validators/`), index generators (`indexing/`), resource generators (`generators/`) |
| `scripts/kits/` | Kit tooling: `validate_kits.py` (schema + reference checks) and `build_kits.py` (deterministic `.zip` archives) |
| `scripts/qa/` | QA harnesses (Playwright + static), mostly under `scripts/qa/resources/` |
| `docs/` | Human contributor docs: `COMPONENT_STRUCTURE.md`, `CONTRIBUTING.md`, `docs/kits/` |
| `snippets-index.json` | **Generated** master index (tech-first paths, no `library/` prefix) |
| `kits-index.json` | **Generated** kit registry (slug → groups, resources, archive digest) consumed by the CLI |
| `index.html` | Root browse page |

## Source of Truth

1. **Canonical:** the filesystem under `library/` and each resource's `metadata.json`.
2. **Generated — never hand-edit:**
   - `snippets-index.json` — regenerate with `python scripts/tooling/indexing/rebuild_index.py`
   - `agents/resources/indexes/*.json` — regenerate with `python scripts/tooling/indexing/build_resource_indexes.py`
   - `kits-index.json` — regenerate with `python scripts/kits/build_kits.py --write-index`
3. **Documentation:** `agents/resources/*.md` (hand-maintained, path-accurate); `docs/`, `README.md` are human-facing and may lag.
4. **Counts:** never quote resource counts from any documentation — read `snippets-index.json`.

## Context Loading — read only what your task requires

1. Find your task in the routing table → read that one `agents/resources/*.md` file.
2. Inspect the actual implementation paths it references.
3. Modify → regenerate indexes if resources changed → validate.

| Task | Read |
|---|---|
| What a resource is; required files; metadata; adding/modifying resources | `agents/resources/resources.md` |
| Repo layout, canonical vs generated, data flow | `agents/resources/architecture.md` |
| React specifics (TSX pipeline, file contract) | `agents/resources/frameworks/react.md` |
| Tailwind specifics (code.html/preview.html, style tokens) | `agents/resources/frameworks/tailwind.md` |
| Vanilla specifics (self-contained code.html, --ds-* tokens) | `agents/resources/frameworks/vanilla.md` |
| CLI behavior, resource resolution, config | `agents/resources/cli.md` |
| MCP server (`devsnips-mcp`), tools, providers, config | `agents/resources/mcp.md` |
| Index generation and validation | `agents/resources/indexing.md` |
| Kits — what a kit is, `kit.json` fields, referencing resources, building release archives | `docs/kits/overview.md` · `docs/kits/authoring.md` · `kits/_schema.json` |
| What to run after changes; QA layers | `agents/resources/qa.md` |
| Step-by-step change procedures | `agents/resources/workflows.md` |
| Naming / file / code conventions | `agents/resources/conventions.md` |

Do NOT load all ten files for every task.

## Required Agent Behavior

- Inspect the real files before modifying anything; the repository is the source of truth.
- Do not invent files, fields, commands, paths, or counts. If a value isn't derivable from the repo, omit it or verify it first.
- Make minimal changes; never touch unrelated resources or files.
- Generated files (`snippets-index.json`, `agents/resources/indexes/*.json`, `kits-index.json`) are regenerated by scripts — never patch them by hand.
- Do not modify resource implementations just to make tooling easier.
- After changes: run the relevant validator/tests (see QA Expectations) and verify the affected output.
- Failures are information — investigate and report rather than silently working around them.

## Safety / Modification Rules

- Never manually edit generated indexes or preview-shell artifacts derived from metadata.
- Never hand-edit `kits-index.json` — it is written by `scripts/kits/build_kits.py --write-index`.
- Never rename, move, or delete resources without regenerating both indexes and confirming no consumer (CLI resolver) breaks.
- New resources must match the exact file contract for their tech + type — see `agents/resources/resources.md` before creating anything.
- Don't change architecture, schemas, or generator behavior without reading `agents/resources/architecture.md` and `agents/resources/indexing.md` first.
- Preserve existing naming, capitalization (`React`, `Tailwind`, `Vanilla`, `Components`, `Sections`, `Templates`), and tech-first index paths (no `library/` prefix) unless the task explicitly changes them.
- Kits reference resources by canonical ID — never copy resource source into `kits/`, never point a kit at a path outside `library/`, and keep every kit `tier: "free"` / `license: "MIT"`.

## QA Expectations

CI (`.github/workflows/ci.yml`) runs these on every push and pull request; run them locally
first. After any change, run the most relevant check — minimum bar:

```
python scripts/tooling/validators/validate.py
```

Regenerate indexes whenever `library/` content or resource metadata changed:

```
python scripts/tooling/indexing/rebuild_index.py
python scripts/tooling/indexing/build_resource_indexes.py
python scripts/tooling/indexing/validate_indexes.py
```

After editing Markdown, or moving/renaming files that documentation references:

```
python scripts/tooling/validators/check_md_links.py
python scripts/tooling/validators/check_agent_doc_paths.py
```

After changing anything under `kits/` (also enforced by `.github/workflows/kits-release.yml` before publishing):

```
python scripts/kits/validate_kits.py
python scripts/kits/build_kits.py --write-index --with-sha256
```

What each layer covers, per-framework rules, and QA harness locations: `agents/resources/qa.md`.

## Important Paths

- Resource spec (required files per tech/type): `agents/resources/resources.md`
- Structure + metadata validator: `scripts/tooling/validators/validate.py`
- Markdown link + agent-doc path checkers: `scripts/tooling/validators/check_md_links.py` · `scripts/tooling/validators/check_agent_doc_paths.py`
- Master index generator: `scripts/tooling/indexing/rebuild_index.py` (`--check` verifies without writing)
- Specialized index generator / validator: `scripts/tooling/indexing/build_resource_indexes.py` · `scripts/tooling/indexing/validate_indexes.py`
- Kit schema / docs: `kits/_schema.json` · `docs/kits/overview.md` · `docs/kits/authoring.md`
- Kit validator / archive builder: `scripts/kits/validate_kits.py` · `scripts/kits/build_kits.py` (`--write-index`, `--with-sha256`)
- Kit registry: `kits-index.json` — kit manifests: `kits/<slug>/kit.json`
- Kit release workflow: `.github/workflows/kits-release.yml`
- CI workflow: `.github/workflows/ci.yml`
- Master index: `snippets-index.json` — specialized indexes: `agents/resources/indexes/`
- CLI entry: `cli/src/index.js` — commands: `cli/src/commands/add.js`, `cli/src/commands/init.js`
- MCP server: `integrations/mcp/src/devsnips_mcp/` — docs: `agents/resources/mcp.md`
- Agent skill: `agents/skills/devsnips/SKILL.md`

## Detailed Documentation

All deep knowledge lives in `agents/resources/` — start from the routing table above, then follow each file's internal references to the exact implementation, validator, and example paths.
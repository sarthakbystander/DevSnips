# Authoring a DevSnips Kit

This guide explains how to propose and add a new free, MIT-licensed kit to `kits/`.

## Directory Structure

Each kit lives at `kits/<slug>/` (never under `library/`) and contains:

```text
kits/<slug>/
├── kit.json     # Manifest validated against kits/_schema.json
├── README.md    # What it is, who it's for, install commands, what to change first, MIT note
└── AGENTS.md    # AI agent adaptation guide (rebranding order, shared contracts, do-not-break)
```

If the kit declares `"extras": [...]`, each declared entry must exist under `kits/<slug>/extras/<entry>` so the release builder can package it.

## `kit.json` Schema

All manifests must validate against [`kits/_schema.json`](../../kits/_schema.json) (JSON Schema draft 2020-12):

- `id`: unique, URL-safe, prefixed with `kit-` (e.g. `kit-vanilla-starter`).
- `slug`: unique, URL-safe kebab-case matching the directory name `kits/<slug>/`.
- `version`: valid SemVer (`1.0.0`).
- `tier`: must be `"free"`. Paid kits (`"pro"`) are rejected.
- `technology`: one of `"react"`, `"tailwind"`, or `"vanilla"`.
- `outcome`: one sentence describing what the user can ship after installing.
- `description`: two or three sentences explaining what is included and why it fits together.
- `updated`: `YYYY-MM-DD`.
- `license`: must be `"MIT"`.
- `groups`: non-empty array of `{ name, description?, resources[] }`. Every resource ID must exist in `snippets-index.json`, match `technology`, and appear at most once across the kit.
- `tags`: non-empty array of kebab-case tags.
- `partnership` *(optional)*: `{ partner, url?, type?, contract? }` marking co-branded or partner-integrated kits (`type` is one of `"co-branded"`, `"integration"`, `"official"`). The same optional `partnership` object is supported on `library/**/metadata.json` and propagated into `snippets-index.json`, `agents/resources/indexes/*.json`, and `kits-index.json`.

## Workflow & Validation Commands

1. Create `kits/<slug>/kit.json`, `README.md`, and `AGENTS.md`.
2. Regenerate `kits-index.json`:

```bash
python scripts/kits/build_kits.py --index-only
```

3. Run the kit validator and the full repository validation gate:

```bash
python scripts/kits/validate_kits.py
python scripts/tooling/validators/validate.py
```

4. Verify deterministic zip builds (never commit `.zip` files):

```bash
python scripts/kits/build_kits.py --out-dir build/kits
```

5. Check Markdown links:

```bash
python scripts/tooling/validators/check_md_links.py
```

## Review Checklist

- [ ] `kits/<slug>/` is at repo root, not under `library/`.
- [ ] `tier` is `"free"` and `license` is `"MIT"`.
- [ ] Every resource ID in `groups[].resources` exists in `snippets-index.json` with no duplicates.
- [ ] `kits-index.json` was regenerated with `build_kits.py --index-only` and has no diff.
- [ ] `python scripts/tooling/validators/validate.py` passes.
- [ ] No `.zip` files are tracked by git (`git ls-files '*.zip'` is empty).

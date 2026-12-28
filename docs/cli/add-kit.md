# CLI — `add kit`

`npx devsnips add kit <slug>` installs every resource a curated kit references, in the kit's own order, using the same per-resource installer as [`add`](add.md). Implementation: `cli/src/commands/add.js` (`runAddKitCommand`).

## Syntax

```bash
npx devsnips add kit <slug> [--force] [--dry-run]
```

| Argument | Required | Meaning |
|---|---|---|
| `<slug>` | Yes | Kit slug from `kits-index.json` (e.g. `vanilla-starter`). Case-insensitive |
| `--force` | No | Overwrite existing destination files instead of failing |
| `--dry-run` | No | Resolve, download, and report the plan without writing anything: no files, no `config.json`/`AGENTS.md` changes |

Flags may appear anywhere after `add`. `add kit` with no slug prints usage and exits `1`.

```bash
npx devsnips add kit vanilla-starter
npx devsnips add kit tailwind-starter --dry-run
npx devsnips add kit mailient-reports --force
```

Take slugs from `kits-index.json` (or the kit's `kit.json`) — never from memory.

## Execution order

1. **Fetch the kits index** (`cli/src/registry/resolver.js` `fetchKitsIndex()`). Downloads `kits-index.json` from GitHub `main`, memoized per process; the payload must contain a `kits` array.
2. **Resolve the kit** (`resolveKit()`). Case-insensitive match of `<slug>` against `kits[].slug`. On failure: "Kit not found" listing every available slug, exit 1.
3. **Print the plan.** Kit name, slug, version, `outcome`, and the install plan grouped by the kit's `groups[].name` — before anything is downloaded or written.
4. **Fetch the registry** (`fetchRegistry()`, memoized) so each resource ID can be resolved.
5. **Install each resource, serially**, in the order of the kit's flattened `resources[]`. Every resource goes through `installResource()` — the exact pipeline documented in [`add`](add.md#execution-order) (resolve → select → download → write → record in `devsnips/config.json`).
6. **Report.** Dry run: the resources that *would* be installed. Real run: `✓ Kit '<slug>' installed successfully (N resources)` plus each `canonicalPath -> destDir`.

A kit install is **not atomic**: resources are installed one at a time, so a failure midway leaves the already-installed resources and their `config.json` records in place. The command stops at the first failing resource and exits `1`.

## Expected output (success)

```text
DevSnips

  Resolving kit 'vanilla-starter'... ✓

Kit: Vanilla Starter Kit (vanilla-starter v1.0.0)
Outcome: Ship a complete, zero-dependency marketing landing page with navigation, hero, social proof, pricing, FAQ, and contact sections.

Install plan (11 resources):
  Layout:
    - Vanilla/Sections/Navigation/navbar-simple
    - Vanilla/Sections/Footer/footer-multi-column
  Hero & proof:
    - Vanilla/Sections/Hero/hero-minimal
    ...

  Resolving Vanilla/Sections/Navigation/navbar-simple... ✓
  Downloading README.md... ✓
  Downloading code.html... ✓
  ...

✓ Kit 'vanilla-starter' installed successfully (11 resources)

  - Vanilla/Sections/Navigation/navbar-simple -> <cwd>/devsnips/vanilla/sections/navigation/navbar-simple
  ...
```

Dry run ends with:

```text
✓ Dry run complete for kit 'vanilla-starter' — no files were written

  Would install 11 resource(s):
    - Vanilla/Sections/Navigation/navbar-simple -> <cwd>/devsnips/vanilla/sections/navigation/navbar-simple
    ...
```

## Filesystem changes

| Change | When |
|---|---|
| One destination directory per kit resource, files written | Real run, per resource |
| `./devsnips/config.json` created | First successful install (through any command) |
| `./devsnips/AGENTS.md` created | First successful install (never overwritten later) |
| Install record appended per resource in `config.json` (`resources[]`) | Every successful resource install |

Nothing outside `./devsnips/` is created or modified. `--dry-run` changes nothing on disk.

## Failure behavior

| Condition | Result |
|---|---|
| `add kit` with no slug | Usage + example printed, exit 1 |
| Unknown slug | "Kit not found" + every available slug and name, exit 1 |
| Kits index unreachable (HTTP error, DNS, timeout, invalid JSON, missing `kits` array) | "Network error" naming the kits index failure, exit 1 |
| A referenced resource is not in the registry | "Component not found" + suggestions for that resource, exit 1; earlier resources stay installed |
| A resource download fails | "Download failed" naming file + resource, exit 1; earlier resources stay installed |
| Destination file already exists | "Filesystem error — File already exists", exit 1 unless `--force` |
| Malformed existing `config.json` | Error naming the JSON problem; file left untouched, exit 1 |

## Edge cases

- **Slug casing** — matching is case-insensitive; `Vanilla-Starter` resolves.
- **Ordering** — installation follows the kit's `resources[]`, which the builder derives from `groups[]` in manifest order. The printed plan is grouped for humans; execution is the flattened list.
- **Re-running a kit** — already-installed resources fail with "File already exists" unless you pass `--force`. Records are de-duplicated by `path`, so re-recording never creates duplicate entries.
- **Partial kits** — remove the installed directories (or re-run with `--force`) to re-sync; there is no `remove` command.
- **Offline / mirrors** — `DEVSNIPS_KITS_INDEX_URL`, `DEVSNIPS_REGISTRY_URL`, and `DEVSNIPS_RAW_BASE` redirect the three endpoints.

## Related

- [Kits overview](../kits/overview.md) — what kits are, the four available slugs, release archives.
- [Authoring a kit](../kits/authoring.md) — `kit.json` contract and validation.
- [`add <path>`](add.md) — the per-resource pipeline each kit resource goes through.
- [CLI reference](../reference/cli-reference.md) — concise syntax reference.

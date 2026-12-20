# Component Curation Audit

Status: executed and current as of 2026-12-20.

## Current registry state

The generated registry is authoritative. It currently contains:

- 839 total resources
- 491 component resources
- 321 section resources
- 27 template resources
- 200 Tailwind components
- 186 React components
- 105 Vanilla components

## Removal policy applied

Removed only when the evidence showed one of these conditions:

- the production source was behaviorally identical to a retained component;
- the resource was a bare native-element lesson or generic one-off snippet;
- the resource was a decorative demo with little reusable structure;
- a stronger resource already covered the same purpose;
- the resource depended on legacy Bootstrap/Font Awesome-era conventions.

Vanilla components without `preview.html` were not treated as failures. Vanilla uses `code.html` as its self-contained source artifact.

## Executed cleanup

- 12 low-value Vanilla `Other` resources were removed in `00d24236`.
- 127 React variants with identical normalized JSX/TSX behavior were removed in `a67a81e2`.
- 6 additional low-value Vanilla demos were removed in `9e7291b4`.
- 3 legacy Vanilla media/social demos were removed in `0d43391a`.

The React duplicate scan compared every JSX/TSX source after removing comments and whitespace. The Tailwind and Vanilla scans compared normalized `code.html` sources. No remaining duplicate source groups span distinct component folders in any of the three stacks.

## What remains intentionally

Distinct variants remain when their source implements a real interaction, state, layout, or integration difference. Specialized families such as React transitions, music players, GitHub activity, and the Tailwind navigation/table families were retained for that reason.

Family names were not forcibly merged when doing so would hide meaningful distinctions—for example, navigation patterns versus navbar style collections, or separate form controls such as inputs, selects, radios, switches, and textareas. Future taxonomy changes should be path migrations with regenerated indexes and CLI-resolution checks, not cosmetic renames.

## Verification

- `python scripts/tooling/indexing/rebuild_index.py`
- `python scripts/tooling/indexing/build_resource_indexes.py`
- `python scripts/tooling/indexing/validate_indexes.py`
- `python scripts/tooling/validators/validate.py`
- Vanilla QA: 170 components scanned, 0 required failures
- Public site `npm run check`: 0 errors, 0 warnings, 22 hints
- Public site `npm run build`: 943 pages built successfully

# Section curation audit

## Scope

This audit covers section resources in Vanilla, Tailwind CSS, and React. The goal is one canonical design reference per section concept, while keeping variants that represent a genuinely different layout, interaction model, responsive behavior, or technology implementation.

The three technology implementations remain separate. A React implementation is not removed merely because the same concept exists in Tailwind or Vanilla.

## Findings

### Tailwind CSS

The Tailwind section inventory contains 200 leaves:

- Ten families (`404`, `Blog`, `Contact`, `FAQ`, `Footer`, `Logos`, `Newsletter`, `Stats`, `Team`, and `Testimonials`) each repeated the same section concept across the same 15 style folders. These were style-skin permutations of one family-level section, not separate information architectures. The `minimal` reference was retained and 140 repeated style leaves were removed.
- The multi-concept families (`AI-Product`, `App-UI`, `Developer`, `Marketing`, and `Premium-Visual`) used three style leaves per concept. Their concepts remain distinct from one another, but the non-`vercel` leaves were style-only repetitions of each concept. The `vercel` reference was retained because it is already used by the published Tailwind starter kit; 22 leaves were removed.
- `SaaS` retains its specialized one-style concepts. The two additional style leaves under `pricing-table` were removed, leaving its `vercel` reference as the canonical implementation.

### React

React has 56 section leaves. The common four-way directions (`bento`, `dark-premium`, `minimal`, and `neo-brutalist`) are not simple palette swaps. The metadata describes different compositions—for example, bento grids, dark split layouts, editorial minimal layouts, and hard-bordered neo-brutalist blocks. These are retained. `Features` also contains distinct interaction and composition variants such as tabs, spotlight, alternating, and split.

### Vanilla

Vanilla has 65 section leaves. Its variants are named by section pattern (`contact-form`, `contact-office-locations`, `hero-split`, `hero-product`, `pricing-comparison`, and so on), rather than by repeated visual skins. These are retained unless a later source comparison proves that two named patterns are behaviorally identical.

## Canonical policy applied

1. Keep one `minimal` reference for the ten Tailwind families that had 15 style skins.
2. Keep one `vercel` reference for the reviewed multi-concept Tailwind families where the other leaves were proven style-only duplicates.
3. Keep React and Vanilla variants when their structure, behavior, or interaction is meaningfully different.
4. Regenerate all indexes after each approved deletion tranche; never hand-edit generated registry data.

## Current status

The audit removed 164 Tailwind section leaves: 140 from the ten 15-skin families, 22 from the multi-concept families, and two extra `SaaS/pricing-table` skins. Tailwind now has 36 section leaves. React remains at 56 section leaves and Vanilla remains at 65 section leaves because their variants represent distinct compositions, interaction models, or section patterns rather than repeated style skins.

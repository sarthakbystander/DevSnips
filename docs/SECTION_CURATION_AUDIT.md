# Section curation audit

## Scope

This audit covers section resources in Vanilla, Tailwind CSS, and React. The goal is one canonical design reference per section concept, while keeping variants that represent a genuinely different layout, interaction model, responsive behavior, or technology implementation.

The three technology implementations remain separate. A React implementation is not removed merely because the same concept exists in Tailwind or Vanilla.

## Findings

### Tailwind CSS

The Tailwind section inventory contains 200 leaves:

- Ten families (`404`, `Blog`, `Contact`, `FAQ`, `Footer`, `Logos`, `Newsletter`, `Stats`, `Team`, and `Testimonials`) each repeat the same section concept across the same 15 style folders: `apple-inspired`, `bento-grid`, `cyber`, `dark-premium`, `edge-glassmorphism`, `editorial`, `elegant-luxury`, `futuristic`, `gradient-mesh`, `minimal`, `monochrome`, `neo-brutalism`, `soft-ui`, `startup-landing`, and `vercel`.
- These are style-skin permutations of one family-level section, not separate information architectures. The canonical reference proposed for this tranche is `minimal`, leaving 10 resources and removing 140 repeated style leaves.
- The multi-concept families (`AI-Product`, `App-UI`, `Developer`, `Marketing`, and `Premium-Visual`) use three styles per concept. Their concepts are distinct from one another, but the style-only duplicates need a second, family-by-family review before removal. The proposed canonical style is `vercel` because it is already used by the published Tailwind starter kit.
- `SaaS` contains 17 concept/style leaves with mixed style coverage. It is intentionally held for a separate review because its concepts have more specialized compositions and kit dependencies.

### React

React has 56 section leaves. The common four-way directions (`bento`, `dark-premium`, `minimal`, and `neo-brutalist`) are not simple palette swaps. The metadata describes different compositions—for example, bento grids, dark split layouts, editorial minimal layouts, and hard-bordered neo-brutalist blocks. These are retained. `Features` also contains distinct interaction and composition variants such as tabs, spotlight, alternating, and split.

### Vanilla

Vanilla has 65 section leaves. Its variants are named by section pattern (`contact-form`, `contact-office-locations`, `hero-split`, `hero-product`, `pricing-comparison`, and so on), rather than by repeated visual skins. These are retained unless a later source comparison proves that two named patterns are behaviorally identical.

## Proposed canonical policy

1. Keep one `minimal` reference for the ten Tailwind families with 15 style skins.
2. Review multi-concept Tailwind families individually, with `vercel` as the default candidate only where the other leaves are proven style-only duplicates.
3. Keep React and Vanilla variants when their structure, behavior, or interaction is meaningfully different.
4. Regenerate all indexes after each approved deletion tranche; never hand-edit generated registry data.

## Current status

No section folders were deleted by this audit. The first proposed deletion tranche is 140 explicitly identified Tailwind style leaves from the ten 15-skin families. The remaining 33 style leaves in multi-concept/SaaS families require explicit confirmation or a narrower structural comparison before deletion.

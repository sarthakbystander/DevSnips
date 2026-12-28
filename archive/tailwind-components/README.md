# Tailwind component curation

Keep a separate variant when it changes the component’s job, layout, keyboard interaction, state model, or integration needs. Color, decoration, content and common utility-class adjustments should usually live in a canonical example.

Each preview uses the same responsive canvas while the snippet keeps its own geometry and color. The preview embeds the copyable snippet. Keep focus visible, support reduced motion for decorative transitions, and preserve real differences between compact controls, navigation, overlays and dense data layouts.

| Family | What earns a separate variant |
| --- | --- |
| Accordions | Single-open FAQ, independent disclosures, filter counts, settings controls, nested and sidebar navigation, timelines, plan-tier questions, and themed examples approved in the earlier review. |
| Buttons | Action priority, layout, icon-only controls, split actions, floating actions, loading/progress, and distinct motion examples. |
| Cards | A different content model or task, such as activity, reports, pricing, media, tasks, or a product. |
| Dropdowns | Different opening rules, choice models, search, nesting, and keyboard behavior. |
| Input | A distinct field type, entry constraint, validation state, or meaningful label pattern. |
| Modals | Confirmation and verification, multi-step forms, media, edge-positioned panels, and different task flows. |
| Navbar | Sticky, split, centered, floating, announcement, documentation and other distinct page layouts. |
| Navigation | Real differences in hierarchy, depth, mobile placement, density, or navigation task. |
| Progress | Determinate, indeterminate, skeleton, upload, usage, goal and milestone patterns. |
| Tables | Sorting, pagination, comparison, filtering, selection, search, expansion and meaningful data layouts. |
| Tabs | Segmented, scrollable, card, vertical and mobile controls, plus distinct content layouts and switching needs. |
| Toasts | Status, undo, queueing, asynchronous settlement, dismissal policies and compact feedback. |
| Tooltips | Placement, delay, onboarding, selection actions and different accessible trigger/content patterns. |

## Archived variants and replacements

Archived source lives alongside this guide, outside the active registry. A replacement covers the closest use case, so review its markup and data hooks when migrating an existing integration.

| Archived variant | Active replacement | Reason |
| --- | --- | --- |
| [Accordions/basic-accordion](./Accordions/basic-accordion/code.html) | [Accordions/minimal-accordion](../../library/Tailwind/Components/Accordions/minimal-accordion/preview.html) | Independent text disclosures with a simpler default presentation. |
| [Accordions/bordered-accordion](./Accordions/bordered-accordion/code.html) | `Accordions/settings-accordion` (retired in dev-tools curation) | Replaced by settings panels/tabs during the developer-tools cut. |
| [Accordions/icon-accordion](./Accordions/icon-accordion/code.html) | `Accordions/sidebar-accordion` (retired in dev-tools curation) | Retired during the developer-tools cut. |
| [Accordions/single-open-accordion](./Accordions/single-open-accordion/code.html) | `Accordions/faq-accordion` (retired in dev-tools curation) | Marketing FAQ accordion retired during the developer-tools cut. |
| [Buttons/animated-button/loading](./Buttons/animated-button/loading/code.html) | [Buttons/loading-button/spinner](../../library/Tailwind/Components/Buttons/loading-button/spinner/preview.html) | Both demonstrate a disabled button with a spinner. The dedicated loading group also covers progress. |
| [Buttons/gradient-button/shadow](./Buttons/gradient-button/shadow/code.html) | [Buttons/basic-button/primary](../../library/Tailwind/Components/Buttons/basic-button/primary/preview.html) | The active primary button is the closest maintained action surface. |
| [Buttons/neumorphism-button/bordered](./Buttons/neumorphism-button/bordered/code.html) | `Buttons/outline-button/primary` (retired in dev-tools curation) | Outlined button duplicate retired during the developer-tools cut. |
| [Buttons/outline-button/dashed](./Buttons/outline-button/dashed/code.html) | `Buttons/outline-button/primary` (retired in dev-tools curation) | Outlined button duplicate retired during the developer-tools cut. |
| [Buttons/outline-button/thick](./Buttons/outline-button/thick/code.html) | `Buttons/outline-button/primary` (retired in dev-tools curation) | Outlined button duplicate retired during the developer-tools cut. |
| [Buttons/icon-button/rounded](./Buttons/icon-button/rounded/code.html) | [Buttons/icon-button/basic](../../library/Tailwind/Components/Buttons/icon-button/basic/preview.html) | Use rounded-full on the same labeled icon control. |
| [Buttons/minimal-button/border](./Buttons/minimal-button/border/code.html) | `Buttons/outline-button/primary` (retired in dev-tools curation) | Outlined button duplicate retired during the developer-tools cut. |
| [Cards/glass-card](./Cards/glass-card/code.html) | [Cards/dashboard-stat-card](../../library/Tailwind/Components/Cards/dashboard-stat-card/preview.html) | Both present headline metrics. The same metric hierarchy can take a translucent surface. |
| [Cards/gradient-card](./Cards/gradient-card/code.html) | [Cards/dashboard-stat-card](../../library/Tailwind/Components/Cards/dashboard-stat-card/preview.html) | The earnings headline and trend belong with stats cards. Goal bars are available in Progress. |
| [Cards/minimal-card](./Cards/minimal-card/code.html) | [Cards/dashboard-stat-card](../../library/Tailwind/Components/Cards/dashboard-stat-card/preview.html) | Both present headline revenue and a change indicator. The stat card can omit its chart. |
| [Dropdowns/click-menu](./Dropdowns/click-menu/code.html) | `Dropdowns/avatar-menu` (retired in dev-tools curation) | Retired during the developer-tools cut. |
| [Dropdowns/divider-menu](./Dropdowns/divider-menu/code.html) | [Dropdowns/action-menu](../../library/Tailwind/Components/Dropdowns/action-menu/preview.html) | Labeled groups and dividers organize a standard action menu. |
| [Input/animated-focus](./Input/animated-focus/code.html) | [Input/outlined](../../library/Tailwind/Components/Input/outlined/preview.html) | Focus animation is a styling modifier. Floating labels still have their own input pattern. |
| [Input/gradient-border](./Input/gradient-border/code.html) | [Input/outlined](../../library/Tailwind/Components/Input/outlined/preview.html) | A gradient surround leaves the text entry behavior unchanged. |
| [Input/neumorphism](./Input/neumorphism/code.html) | [Input/outlined](../../library/Tailwind/Components/Input/outlined/preview.html) | The retained field uses a subtle inset shadow. |
| [Input/underline](./Input/underline/code.html) | [Input/outlined](../../library/Tailwind/Components/Input/outlined/preview.html) | The retained field keeps a visible label and focus outline. |
| [Navbar/cyber](./Navbar/cyber/code.html) | `Navbar/startup-landing` (retired in dev-tools curation) | Startup marketing navbar retired during the developer-tools cut. |
| [Navigation/gradient-navbar](./Navigation/gradient-navbar/code.html) | `Navigation/basic-navbar` (retired in dev-tools curation) | Generic marketing navbar retired during the developer-tools cut. |
| [Navigation/saas-navbar](./Navigation/saas-navbar/code.html) | `Navigation/basic-navbar` (retired in dev-tools curation) | Generic marketing navbar retired during the developer-tools cut. |
| [Navigation/glass-navbar](./Navigation/glass-navbar/code.html) | `Navigation/corporate-navbar` (retired in dev-tools curation) | Corporate navbar retired during the developer-tools cut. |
| [Tables/responsive-table](./Tables/responsive-table/code.html) | `Tables/order-management-table` (retired in dev-tools curation) | E-commerce order table retired during the developer-tools cut. |
| [Tabs/underline-tabs](./Tabs/underline-tabs/code.html) | `Tabs/animated-tabs` (retired in dev-tools curation) | Retired in favor of segmented/settings/vertical dev-tools tabs. |
| [Toasts/glass-toast](./Toasts/glass-toast/code.html) | [Toasts/status-toasts](../../library/Tailwind/Components/Toasts/status-toasts/preview.html) | Both show dismissible semantic notifications. The glass treatment is an optional surface. |

## Input curation

| Retired entry | Current example |
| --- | --- |
| [character-count](./Input/character-count/code.html) | `Input/textarea` (retired in dev-tools curation) |
| [dark-mode](./Input/dark-mode/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [disabled-readonly](./Input/disabled-readonly/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [filled](./Input/filled/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [floating-label](./Input/floating-label/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [glassmorphism](./Input/glassmorphism/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [icon-left](./Input/icon-left/code.html) | `Input/search-with-autocomplete` (retired in dev-tools curation) |
| [search-with-filters](./Input/search-with-filters/code.html) | `Input/search-with-autocomplete` (retired in dev-tools curation) |
| [split-input](./Input/split-input/code.html) | `Input/otp-6-digit` (retired in dev-tools curation) |
| [validation-states](./Input/validation-states/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [with-helper](./Input/with-helper/code.html) | [outlined](../../library/Tailwind/Components/Input/outlined/preview.html) |
| [with-prefix](./Input/with-prefix/code.html) | `Input/currency-input` (retired in dev-tools curation) |
| [with-suffix](./Input/with-suffix/code.html) | `Input/password-toggle` (retired in dev-tools curation) |

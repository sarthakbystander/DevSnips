import { useId } from "react";
export type ComparisonValue = boolean | string;
export interface ComparisonOption {
  id: string;
  name: string;
  description?: string;
  featured?: boolean;
}
export interface ComparisonFeature {
  label: string;
  description?: string;
  values: Record<string, ComparisonValue>;
}
export interface ComparisonSectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  options?: ComparisonOption[];
  features?: ComparisonFeature[];
}
const DEFAULT_OPTIONS: ComparisonOption[] = [
  { id: "devsnips", name: "DevSnips", description: "Composable UI for working developers", featured: true },
  { id: "starter", name: "Starter kit", description: "A smaller local component set" },
  { id: "custom", name: "Build in-house", description: "Your team owns every decision" },
];
const DEFAULT_FEATURES: ComparisonFeature[] = [
  {
    label: "Ready-to-use React sections",
    values: { devsnips: true, starter: "12 sections", custom: "Build yourself" },
  },
  {
    label: "Design tokens",
    description: "Shared semantic values for consistent UI",
    values: { devsnips: true, starter: true, custom: "Custom system" },
  },
  { label: "Responsive states", values: { devsnips: true, starter: "Basic", custom: "Build yourself" } },
  { label: "Accessibility patterns", values: { devsnips: "Included", starter: false, custom: "Team-owned" } },
  { label: "Source ownership", values: { devsnips: "Exportable", starter: "Exportable", custom: true } },
  {
    label: "Ongoing maintenance",
    values: { devsnips: "Library updates", starter: "Self-managed", custom: "Team-owned" },
  },
];
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";
function State({ value }: { value: ComparisonValue }) {
  if (value === true)
    return (
      <span className="font-medium">
        Included<span className="sr-only"> in this comparison</span>
      </span>
    );
  if (value === false) return <span className="text-[var(--ds-color-muted-foreground)]">Not included</span>;
  return <span>{value}</span>;
}
export function ComparisonSection({
  eyebrow = "Compare approaches",
  title = "Compare your build options",
  description = "A compact view of what you get with a maintained UI library versus starting small or owning the system yourself.",
  options = DEFAULT_OPTIONS,
  features = DEFAULT_FEATURES,
}: ComparisonSectionProps) {
  const headingId = useId();
  return (
    <section
      data-material="react-comparison-minimal"
      aria-labelledby={headingId}
      className="overflow-x-hidden bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-comparison-minimal"] {
  color-scheme: light dark;
  --paper: light-dark(#f5f5f5,#181818);
  --panel: light-dark(#fff,#222);
  --ink: light-dark(#222,#e5e5e5);
  --quiet: light-dark(#595959,#b5b5b5);
  --rule: light-dark(#d6d6d6,#434343);
  --lift: inset 0 1px 0 #ffffff15, 0 1px 2px #0001, 0 5px 14px #00000008;
  --mono: 'DM Mono',ui-monospace,monospace;
  font-family: 'Space Grotesk',system-ui,sans-serif;
  background-color: var(--paper);
  color: var(--ink);
  isolation: isolate;
  position: relative;
  overflow-wrap: anywhere;
}
:where(.dark,[data-theme="dark"]) [data-material="react-comparison-minimal"], [data-material="react-comparison-minimal"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-comparison-minimal"], [data-material="react-comparison-minimal"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-comparison-minimal"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-comparison-minimal"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-comparison-minimal"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-comparison-minimal"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-comparison-minimal"] :is(button,a):active {translate:0 1px}
[data-material="react-comparison-minimal"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-comparison-minimal"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-comparison-minimal"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-comparison-minimal"] {
  --ds-font-sans: 'Space Grotesk',system-ui,sans-serif;
  --ds-font-mono: var(--mono);
  --ds-radius-xs:4px; --ds-radius-sm:6px; --ds-radius-md:9px; --ds-radius-lg:14px; --ds-radius-full:999px;
  --ds-color-background:var(--paper); --ds-color-foreground:var(--ink);
  --ds-color-primary:var(--ink); --ds-color-primary-foreground:var(--paper);
  --ds-color-muted-foreground:var(--quiet); --ds-color-accent:var(--ink);
  --ds-color-border:var(--rule); --ds-color-border-strong:var(--quiet); --ds-color-border-subtle:var(--rule);
  --ds-color-surface:var(--panel); --ds-color-surface-elevated:var(--panel);
  --ds-color-surface-hover:light-dark(#ececec,#333); --ds-color-surface-subtle:var(--paper);
  --ds-color-focus-ring:var(--ink); --ds-color-input:var(--rule);
  --ds-color-link:var(--ink); --ds-color-link-hover:var(--quiet);
  --ds-color-destructive:light-dark(#a52736,#ff9ba5); --ds-color-success:light-dark(#236245,#91d6b0);
}
[data-material="react-comparison-minimal"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-comparison-minimal"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-comparison-minimal"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
[data-material="react-comparison-minimal"] [role=region]:focus-visible{outline-offset:-3px}
[data-material="react-comparison-minimal"] th:first-child{position:sticky;left:0;background:var(--panel);border-right:1px solid var(--rule)}
[data-material="react-comparison-minimal"] tbody tr:hover :is(td,th){background:var(--paper)}
@media(max-width:600px){[data-material="react-comparison-minimal"] table th:first-child{width:8rem;padding-inline:.75rem} [data-material="react-comparison-minimal"] table{table-layout:fixed;min-width:40rem}}

@media (prefers-reduced-motion:reduce) {
  [data-material="react-comparison-minimal"] *, [data-material="react-comparison-minimal"] *::before, [data-material="react-comparison-minimal"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(4rem,3rem+4vw,6rem)] sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className="mt-3 text-[clamp(1.875rem,1.65rem+1vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em]"
          >
            {title}
          </h2>
          <p className="mt-4 text-base leading-6 text-[var(--ds-color-muted-foreground)]">{description}</p>
        </header>
        <div className="mt-10 max-w-full overflow-hidden rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)]">
          <div
            className="max-w-full overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Comparison matrix"
          >
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)]">
                  <th
                    scope="col"
                    className="w-[34%] px-5 py-4 text-xs font-semibold uppercase tracking-[0.04em] text-[var(--ds-color-muted-foreground)]"
                  >
                    Capability
                  </th>
                  {options.map((option) => (
                    <th scope="col" key={option.id} className="min-w-[180px] px-5 py-4 align-top">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{option.name}</span>
                        {option.featured ? (
                          <span className="rounded-[var(--ds-radius-full)] border border-[var(--ds-color-border-strong)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em]">
                            Recommended
                          </span>
                        ) : null}
                      </div>
                      {option.description ? (
                        <span className="mt-1 block text-xs font-normal leading-5 text-[var(--ds-color-muted-foreground)]">
                          {option.description}
                        </span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {features.map((feature) => (
                  <tr
                    key={feature.label}
                    className="border-b border-[var(--ds-color-border-subtle)] last:border-b-0"
                  >
                    <th scope="row" className="px-5 py-4 align-top text-sm font-medium">
                      {feature.label}
                      {feature.description ? (
                        <span className="mt-1 block text-xs font-normal leading-5 text-[var(--ds-color-muted-foreground)]">
                          {feature.description}
                        </span>
                      ) : null}
                    </th>
                    {options.map((option) => (
                      <td key={option.id} className="px-5 py-4 align-top text-sm leading-5">
                        <State value={feature.values[option.id] ?? "Not specified"} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-xs leading-5 text-[var(--ds-color-muted-foreground)]">
          On narrow screens, scroll the table horizontally to compare the available options.
        </p>
      </div>
    </section>
  );
}

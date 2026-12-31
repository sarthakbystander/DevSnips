import { useId } from "react";

/** Uses the system palette unless a parent supplies an explicit theme. */

export interface HeroAction {
  label: string;
  href: string;
}

export interface HeroSectionProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  proofLogos?: string[];
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const PRIMARY_ACTION_CLASSES =
  "inline-flex h-11 items-center justify-center rounded-[var(--ds-radius-sm)] bg-[var(--ds-color-primary)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-primary-foreground)] transition-colors duration-150 ease-out hover:bg-[color-mix(in_srgb,var(--ds-color-primary)_88%,#000)] motion-reduce:transition-none " +
  FOCUS_RING;

const SECONDARY_ACTION_CLASSES =
  "inline-flex h-11 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border-strong)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-foreground)] transition-colors duration-150 ease-out hover:bg-[var(--ds-color-surface-hover)] motion-reduce:transition-none " +
  FOCUS_RING;

const DEFAULT_PROOF_LOGOS = [
  "Northwind Labs",
  "Helio Systems",
  "Flatiron",
  "Sendero",
  "Vantage Works",
];

interface Metric {
  label: string;
  value: string;
}

const PANEL_METRICS: Metric[] = [
  { label: "Deploys per week", value: "1,842" },
  { label: "Median build time", value: "38s" },
  { label: "Bundle delta", value: "-0.4 kB" },
];

/**
 * Decorative product artifact. Renders identical text content to plain DOM;
 * the whole panel is hidden from assistive technology so the headline block
 * stays the sole source of meaning.
 */
function MetricPanel() {
  return (
    <figure
      aria-hidden="true"
      className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-6 lg:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-[family-name:var(--ds-font-mono)] uppercase leading-[1.4] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
          Release pipeline
        </p>
        <p className="rounded-[var(--ds-radius-full)] border border-[var(--ds-color-border)] px-3 py-1 text-xs font-medium leading-[1.4] text-[var(--ds-color-muted-foreground)]">
          Operational
        </p>
      </div>
      <svg viewBox="0 0 320 64" className="mt-6 h-16 w-full">
        <polyline
          points="0,52 32,44 64,46 96,32 128,34 160,22 192,26 224,14 256,18 288,8 320,12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[var(--ds-color-accent)]"
        />
        {[
          [32, 44],
          [96, 32],
          [160, 22],
          [224, 14],
          [288, 8],
        ].map(([x, y]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="3"
            fill="currentColor"
            className="text-[var(--ds-color-accent)]"
          />
        ))}
      </svg>
      <dl className="mt-6 divide-y divide-[var(--ds-color-border-subtle)] border-t border-[var(--ds-color-border-subtle)]">
        {PANEL_METRICS.map((metric) => (
          <div
            key={metric.label}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <dt className="text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
              {metric.label}
            </dt>
            <dd className="font-[family-name:var(--ds-font-mono)] text-sm font-medium leading-5 tabular-nums text-[var(--ds-color-foreground)]">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function HeroSection({
  eyebrow = "React Sections",
  heading = "Your product deserves a sharper first impression.",
  lede = "Composable hero, feature, and pricing sections with a shared token system — dark surfaces, hairline borders, and hierarchy that reads like a designed page.",
  primaryAction = { label: "Start building", href: "#get-started" },
  secondaryAction = { label: "Explore the library", href: "#library" },
  proofLogos = DEFAULT_PROOF_LOGOS,
}: HeroSectionProps) {
  const headingId = useId();
  return (
    <section data-material="react-hero-dark-premium" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-hero-dark-premium"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-hero-dark-premium"], [data-material="react-hero-dark-premium"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-hero-dark-premium"], [data-material="react-hero-dark-premium"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-hero-dark-premium"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-hero-dark-premium"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-hero-dark-premium"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-hero-dark-premium"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-hero-dark-premium"] :is(button,a):active {translate:0 1px}
[data-material="react-hero-dark-premium"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-hero-dark-premium"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-hero-dark-premium"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-hero-dark-premium"] {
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
[data-material="react-hero-dark-premium"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-hero-dark-premium"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-hero-dark-premium"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-hero-dark-premium"] *, [data-material="react-hero-dark-premium"] *::before, [data-material="react-hero-dark-premium"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(5rem,3.5rem+6vw,8rem)] sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="max-w-xl lg:col-span-6">
            <p className="text-xs font-semibold uppercase leading-[1.3] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
              {eyebrow}
            </p>
            <h1
              id={headingId}
              className="mt-3 text-[clamp(2.5rem,1.9rem+2.8vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.02em]"
            >
              {heading}
            </h1>
            <p className="mt-4 text-[clamp(1rem,0.95rem+0.25vw,1.125rem)] leading-[1.5] text-[var(--ds-color-muted-foreground)]">
              {lede}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={primaryAction.href} className={PRIMARY_ACTION_CLASSES}>
                {primaryAction.label}
              </a>
              <a
                href={secondaryAction.href}
                className={SECONDARY_ACTION_CLASSES}
              >
                {secondaryAction.label}
              </a>
            </div>
            <p className="mt-12 text-xs font-[family-name:var(--ds-font-mono)] uppercase leading-[1.4] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
              Shipping weekly at
            </p>
            <ul className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              {proofLogos.map((logo) => (
                <li
                  key={logo}
                  className="text-sm font-medium leading-5 text-[var(--ds-color-muted-foreground)]"
                >
                  {logo}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6">
            <MetricPanel />
          </div>
        </div>
      </div>
    </section>
  );
}

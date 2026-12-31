import { useId } from "react";

/** Uses the system palette unless a parent supplies an explicit theme. */

export interface FeaturedStat {
  value: string;
  label: string;
  context: string;
  accent?: boolean;
}

export interface RateStat {
  label: string;
  value: string;
}

export interface StatsSectionProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  linkLabel?: string;
  linkHref?: string;
  panelCaption?: string;
  featured?: FeaturedStat[];
  rates?: RateStat[];
}

const LINK_CLASSES =
  "mt-6 inline-flex items-center rounded-[var(--ds-radius-sm)] text-sm font-medium leading-5 text-[var(--ds-color-link)] underline underline-offset-4 transition-colors duration-150 ease-out hover:text-[var(--ds-color-link-hover)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const DEFAULT_FEATURED: FeaturedStat[] = [
  {
    value: "4.8B",
    label: "Requests processed in the last 30 days",
    context: "Across 62 edge regions",
  },
  {
    value: "99.995%",
    label: "Uptime, trailing 12 months",
    context: "All customer-facing write paths",
    accent: true,
  },
];

const DEFAULT_RATES: RateStat[] = [
  { label: "p99 authorization latency", value: "82ms" },
  { label: "p99 capture latency", value: "141ms" },
  { label: "Webhook delivery success", value: "99.98%" },
  { label: "Tokens in rotation", value: "2.4M" },
];

export function StatsSection({
  eyebrow = "Ledgerline telemetry",
  heading = "Payments infrastructure, measured in the open.",
  lede = "Ledgerline moves money between ledgers. Every number here is computed from production traffic and published monthly — the same figures our own team runs on.",
  linkLabel = "Read the latest monthly telemetry report",
  linkHref = "#telemetry",
  panelCaption = "Telemetry — last 24 hours",
  featured = DEFAULT_FEATURED,
  rates = DEFAULT_RATES,
}: StatsSectionProps) {
  const headingId = useId();
  return (
    <section data-material="react-stats-dark-premium" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-stats-dark-premium"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-stats-dark-premium"], [data-material="react-stats-dark-premium"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-stats-dark-premium"], [data-material="react-stats-dark-premium"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-stats-dark-premium"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-stats-dark-premium"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-stats-dark-premium"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-stats-dark-premium"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-stats-dark-premium"] :is(button,a):active {translate:0 1px}
[data-material="react-stats-dark-premium"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-stats-dark-premium"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-stats-dark-premium"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-stats-dark-premium"] {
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
[data-material="react-stats-dark-premium"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-stats-dark-premium"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-stats-dark-premium"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-stats-dark-premium"] *, [data-material="react-stats-dark-premium"] *::before, [data-material="react-stats-dark-premium"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(4rem,3rem+4vw,6rem)] sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase leading-[1.3] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
              {eyebrow}
            </p>
            <h2
              id={headingId}
              className="mt-3 text-[clamp(1.875rem,1.65rem+1vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em]"
            >
              {heading}
            </h2>
            <p className="mt-4 text-[clamp(1rem,0.95rem+0.25vw,1.125rem)] leading-[1.5] text-[var(--ds-color-muted-foreground)]">
              {lede}
            </p>
            <a href={linkHref} className={LINK_CLASSES}>
              {linkLabel}
            </a>
          </div>

          <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-6 lg:col-span-8 lg:p-8">
            <p className="font-[family-name:var(--ds-font-mono)] text-xs font-medium uppercase leading-[1.4] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
              {panelCaption}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[var(--ds-color-border-subtle)] pt-6 sm:grid-cols-2 sm:gap-8">
              {featured.map((stat) => (
                <div key={stat.label}>
                  <p
                    className={
                      "text-[clamp(1.75rem,1.5rem+1.2vw,2.25rem)] font-semibold leading-[1.2] tracking-[-0.02em] tabular-nums " +
                      (stat.accent
                        ? "text-[var(--ds-color-accent)]"
                        : "text-[var(--ds-color-foreground)]")
                    }
                  >
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm leading-5">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-[family-name:var(--ds-font-mono)] text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
                    {stat.context}
                  </p>
                </div>
              ))}
            </div>
            <dl className="mt-6 divide-y divide-[var(--ds-color-border-subtle)] border-t border-[var(--ds-color-border-subtle)]">
              {rates.map((rate) => (
                <div
                  key={rate.label}
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                    {rate.label}
                  </dt>
                  <dd className="font-[family-name:var(--ds-font-mono)] text-sm font-medium leading-5 tabular-nums">
                    {rate.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

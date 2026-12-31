import { useId } from "react";

/**
 * DevSnips React Stats — Minimal direction (the reference composition).
 *
 * A left-aligned header block above a ruled stat rail (§4.2): four metrics
 * in one hairline-separated list — a horizontal divider stack on mobile,
 * vertical hairline dividers between columns at lg. No cards, no fills, no
 * effects; the design is the spacing (§6) and the numerical hierarchy from
 * `section.stat` + mono labels alone (§5.2–§5.3).
 *
 * The strip is a compact section, so it uses the compact rhythm
 * (`section.padding-y` compact, §8). Every metric carries a label and one
 * line of honest context — no bare numbers. Static by design: nothing
 * here is interactive.
 */

export interface StatItem {
  value: string;
  label: string;
  description: string;
}

export interface StatsSectionProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  stats?: StatItem[];
}

const DEFAULT_STATS: StatItem[] = [
  {
    value: "1.2B",
    label: "API requests per month",
    description: "Counted, billed, and explainable down to the endpoint.",
  },
  {
    value: "42ms",
    label: "p95 ingest latency",
    description: "From edge collector to queryable metric, last 24 hours.",
  },
  {
    value: "99.99%",
    label: "Uptime, trailing 12 months",
    description: "One 42-minute incident in May, with a public postmortem.",
  },
  {
    value: "8,400",
    label: "Teams metering in production",
    description: "From two-person shops to public usage-based billers.",
  },
];

export function StatsSection({
  eyebrow = "Meterline in numbers",
  heading = "The metering numbers, in the open.",
  lede = "Meterline measures API traffic for teams that bill on it. These are the operating numbers we publish every quarter, not a marketing page.",
  stats = DEFAULT_STATS,
}: StatsSectionProps) {
  const headingId = useId();
  return (
    <section data-material="react-stats-minimal" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-stats-minimal"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-stats-minimal"], [data-material="react-stats-minimal"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-stats-minimal"], [data-material="react-stats-minimal"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-stats-minimal"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-stats-minimal"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-stats-minimal"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-stats-minimal"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-stats-minimal"] :is(button,a):active {translate:0 1px}
[data-material="react-stats-minimal"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-stats-minimal"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-stats-minimal"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-stats-minimal"] {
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
[data-material="react-stats-minimal"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-stats-minimal"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-stats-minimal"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
[data-material="react-stats-minimal"] ul{border-top:2px solid var(--ink);margin-top:2rem}
[data-material="react-stats-minimal"] li p:first-child{font-size:clamp(2rem,3.5vw,3.25rem);letter-spacing:-.07em}
[data-material="react-stats-minimal"] li p:nth-child(2){color:var(--ink)}

@media (prefers-reduced-motion:reduce) {
  [data-material="react-stats-minimal"] *, [data-material="react-stats-minimal"] *::before, [data-material="react-stats-minimal"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(2.5rem,2rem+2vw,4rem)] sm:px-6 lg:px-8">
        <div className="max-w-2xl">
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
        </div>

        <ul className="mt-12 grid grid-cols-1 divide-y divide-[var(--ds-color-border)] border-y border-[var(--ds-color-border)] lg:mt-16 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {stats.map((stat) => (
            <li key={stat.label} className="py-6 lg:px-8 lg:py-8 lg:first:pl-0 lg:last:pr-0">
              <p className="text-[clamp(1.75rem,1.5rem+1.2vw,2.25rem)] font-semibold leading-[1.2] tracking-[-0.02em] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 font-[family-name:var(--ds-font-mono)] text-xs font-medium uppercase leading-[1.3] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
                {stat.label}
              </p>
              <p className="mt-3 text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                {stat.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

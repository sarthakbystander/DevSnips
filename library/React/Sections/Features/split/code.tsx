import { useId } from "react";

/** Uses the system palette unless a parent supplies an explicit theme. */

export interface SplitFeature {
  title: string;
  description: string;
}

export interface FeatureAction {
  label: string;
  href: string;
}

export interface FeaturesSectionProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  features?: SplitFeature[];
  primaryAction?: FeatureAction;
  secondaryAction?: FeatureAction;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const PRIMARY_ACTION_CLASSES =
  "inline-flex h-11 items-center justify-center rounded-[var(--ds-radius-sm)] bg-[var(--ds-color-primary)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-primary-foreground)] transition-colors duration-150 ease-out hover:bg-[color-mix(in_srgb,var(--ds-color-primary)_88%,#000)] motion-reduce:transition-none " +
  FOCUS_RING;

const SECONDARY_ACTION_CLASSES =
  "inline-flex h-11 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border-strong)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-foreground)] transition-colors duration-150 ease-out hover:bg-[var(--ds-color-surface-hover)] motion-reduce:transition-none " +
  FOCUS_RING;

const DEFAULT_FEATURES: SplitFeature[] = [
  {
    title: "Sub-millisecond edge reads",
    description:
      "Queues are materialized at every point of presence, so consumers read from the edge they connected to — not from a region an ocean away.",
  },
  {
    title: "Backpressure you can see",
    description:
      "Per-consumer lag is a first-class metric with its own chart, alerting threshold, and scaling hook, not a number buried in logs.",
  },
  {
    title: "Exactly-once semantics",
    description:
      "Delivery is deduplicated end to end; consumer restarts and redeliveries never apply the same message twice.",
  },
];

interface QueueRow {
  label: string;
  value: string;
}

const QUEUE_ROWS: QueueRow[] = [
  { label: "Messages in flight", value: "18,204" },
  { label: "Oldest unconsumed", value: "0.8s" },
  { label: "Consumer lag p99", value: "41ms" },
];

const QUEUE_BARS: number[] = [34, 28, 41, 36, 52, 44, 61, 49, 66, 58, 47, 72];

function RowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-1 h-4 w-4 shrink-0 text-[var(--ds-color-muted-foreground)]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3.5 8.5 2.5 2.5 6.5-6.5" />
    </svg>
  );
}

/**
 * Decorative queue-depth panel. Renders identical text content to plain
 * DOM; hidden from assistive technology so the feature copy stays the sole
 * source of meaning.
 */
function QueuePanel() {
  return (
    <figure
      aria-hidden="true"
      className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-6 lg:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="font-[family-name:var(--ds-font-mono)] text-xs font-medium uppercase leading-[1.4] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
          Queue depth · us-east
        </p>
        <p className="rounded-[var(--ds-radius-full)] border border-[var(--ds-color-border)] px-3 py-1 text-xs font-medium leading-[1.4] text-[var(--ds-color-muted-foreground)]">
          Draining
        </p>
      </div>
      <svg viewBox="0 0 320 96" className="mt-6 h-20 w-full">
        {QUEUE_BARS.map((height, index) => (
          <rect
            key={index}
            x={index * 27 + 2}
            y={88 - height}
            width="18"
            height={height}
            rx="2"
            fill="currentColor"
            className="text-[var(--ds-color-accent)]"
          />
        ))}
        <line
          x1="0"
          y1="90"
          x2="320"
          y2="90"
          stroke="currentColor"
          strokeWidth="1"
          className="text-[var(--ds-color-border)]"
        />
      </svg>
      <dl className="mt-6 divide-y divide-[var(--ds-color-border-subtle)] border-t border-[var(--ds-color-border-subtle)]">
        {QUEUE_ROWS.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <dt className="text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
              {row.label}
            </dt>
            <dd className="font-[family-name:var(--ds-font-mono)] text-sm font-medium leading-5 tabular-nums text-[var(--ds-color-foreground)]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function FeaturesSection({
  eyebrow = "Edge message queue",
  heading = "Your queue should live where your users do.",
  lede = "Relay runs durable message queues at the edge, with the delivery guarantees of a regional broker and the latency of a local read.",
  features = DEFAULT_FEATURES,
  primaryAction = { label: "Create a queue", href: "#get-started" },
  secondaryAction = { label: "Benchmarks", href: "#benchmarks" },
}: FeaturesSectionProps) {
  const headingId = useId();
  return (
    <section data-material="react-features-split" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-features-split"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-features-split"], [data-material="react-features-split"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-features-split"], [data-material="react-features-split"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-features-split"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-features-split"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-features-split"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-features-split"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-features-split"] :is(button,a):active {translate:0 1px}
[data-material="react-features-split"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-features-split"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-features-split"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-features-split"] {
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
[data-material="react-features-split"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-features-split"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-features-split"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-features-split"] *, [data-material="react-features-split"] *::before, [data-material="react-features-split"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(4rem,3rem+4vw,6rem)] sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="max-w-xl lg:col-span-6">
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
            <ul className="mt-10 space-y-6">
              {features.map((feature) => (
                <li key={feature.title} className="flex gap-3">
                  <RowIcon />
                  <div>
                    <h3 className="text-base font-semibold leading-6">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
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
          </div>
          <div className="lg:col-span-6">
            <QueuePanel />
          </div>
        </div>
      </div>
    </section>
  );
}

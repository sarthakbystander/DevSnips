import { useId } from "react";

/** Uses the system palette unless a parent supplies an explicit theme. */

export interface PricingAction {
  label: string;
  href: string;
}

export interface DarkPlan {
  name: string;
  audience: string;
  price: string;
  period: string;
  priceNote: string;
  features: string[];
  action: PricingAction;
  featured?: boolean;
}

export interface UsageRate {
  label: string;
  price: string;
  unit: string;
}

export interface PricingSectionProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  plans?: DarkPlan[];
  rates?: UsageRate[];
  ratesCaption?: string;
  footnote?: string;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const PRIMARY_ACTION_CLASSES =
  "inline-flex h-11 w-full items-center justify-center rounded-[var(--ds-radius-sm)] bg-[var(--ds-color-primary)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-primary-foreground)] transition-colors duration-150 ease-out hover:bg-[color-mix(in_srgb,var(--ds-color-primary)_88%,#000)] motion-reduce:transition-none " +
  FOCUS_RING;

const QUIET_ACTION_CLASSES =
  "inline-flex h-11 w-full items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border-strong)] px-5 text-sm font-semibold leading-5 text-[var(--ds-color-foreground)] transition-colors duration-150 ease-out hover:bg-[var(--ds-color-surface-hover)] motion-reduce:transition-none " +
  FOCUS_RING;

const DEFAULT_PLANS: DarkPlan[] = [
  {
    name: "Community",
    audience: "Open source and learning",
    price: "$0",
    period: "per month",
    priceNote: "Free forever, no card required",
    features: [
      "1,000 components",
      "100 MB artifact storage",
      "Public collections",
      "Community support",
    ],
    action: { label: "Start for free", href: "#signup" },
  },
  {
    name: "Pro",
    audience: "Professional work, metered fairly",
    price: "$12",
    period: "per user / month",
    priceNote: "Plus platform usage, metered per second",
    features: [
      "Unlimited components",
      "10 GB artifact storage included",
      "Private collections",
      "VS Code extension",
      "Priority support",
    ],
    action: { label: "Start 14-day trial", href: "#trial" },
    featured: true,
  },
];

const DEFAULT_RATES: UsageRate[] = [
  { label: "Extra storage", price: "$0.15", unit: "per GB / month" },
  { label: "Bandwidth", price: "$0.09", unit: "per GB" },
  { label: "Build minutes", price: "$0.004", unit: "per minute" },
];

function CheckGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-color-muted-foreground)]"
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

export function PricingSection({
  eyebrow = "Pricing",
  heading = "A free tier that stays free, a paid tier that meters honestly.",
  lede = "Community covers learning and open source. Pro adds the professional surface — and anything you consume beyond the plan is priced per unit, in the open.",
  plans = DEFAULT_PLANS,
  rates = DEFAULT_RATES,
  ratesCaption = "Platform usage beyond the Pro allowance",
  footnote = "Prices in USD. Usage is calculated per second and capped with spend limits you set yourself.",
}: PricingSectionProps) {
  const headingId = useId();
  return (
    <section data-material="react-pricing-dark-premium" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-pricing-dark-premium"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-pricing-dark-premium"], [data-material="react-pricing-dark-premium"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-pricing-dark-premium"], [data-material="react-pricing-dark-premium"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-pricing-dark-premium"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-pricing-dark-premium"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-pricing-dark-premium"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-pricing-dark-premium"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-pricing-dark-premium"] :is(button,a):active {translate:0 1px}
[data-material="react-pricing-dark-premium"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-pricing-dark-premium"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-pricing-dark-premium"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-pricing-dark-premium"] {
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
[data-material="react-pricing-dark-premium"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-pricing-dark-premium"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-pricing-dark-premium"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-pricing-dark-premium"] *, [data-material="react-pricing-dark-premium"] *::before, [data-material="react-pricing-dark-premium"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[1280px] px-4 py-[clamp(4rem,3rem+4vw,6rem)] sm:px-6 lg:px-8">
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

        <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
            {plans.map((plan) => (
              <li
                key={plan.name}
                className={
                  "flex flex-col rounded-[var(--ds-radius-md)] border bg-[var(--ds-color-surface)] p-6 lg:p-8 " +
                  (plan.featured
                    ? "border-[var(--ds-color-border-strong)]"
                    : "border-[var(--ds-color-border)]")
                }
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-base font-semibold leading-6">
                    {plan.name}
                  </h3>
                  {plan.featured ? (
                    <p className="rounded-[var(--ds-radius-full)] border border-[var(--ds-color-border-strong)] px-3 py-1 text-xs font-semibold leading-[1.4]">
                      Most popular
                    </p>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                  {plan.audience}
                </p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-[clamp(1.75rem,1.5rem+1.2vw,2.25rem)] font-semibold leading-[1.2] tracking-[-0.02em] tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                    {plan.period}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
                  {plan.priceNote}
                </p>
                <ul className="mt-6 space-y-3 border-t border-[var(--ds-color-border)] pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <CheckGlyph />
                      <span className="text-sm leading-5">{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex-1" aria-hidden="true" />
                <a
                  href={plan.action.href}
                  className={
                    plan.featured
                      ? PRIMARY_ACTION_CLASSES
                      : QUIET_ACTION_CLASSES
                  }
                >
                  {plan.action.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-6 lg:col-span-4 lg:p-8">
            <p className="font-[family-name:var(--ds-font-mono)] text-xs font-medium uppercase leading-[1.4] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
              {ratesCaption}
            </p>
            <dl className="mt-6 divide-y divide-[var(--ds-color-border-subtle)] border-t border-[var(--ds-color-border-subtle)]">
              {rates.map((rate) => (
                <div
                  key={rate.label}
                  className="flex items-baseline justify-between gap-4 py-4"
                >
                  <dt className="text-sm leading-5 text-[var(--ds-color-muted-foreground)]">
                    {rate.label}
                  </dt>
                  <dd className="text-right">
                    <span className="font-[family-name:var(--ds-font-mono)] text-sm font-medium leading-5 tabular-nums">
                      {rate.price}
                    </span>
                    <span className="block text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
                      {rate.unit}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
              Set a monthly spend cap per workspace. The meter stops at the
              cap — never a surprise invoice.
            </p>
          </div>
        </div>

        <p className="mt-8 text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
          {footnote}
        </p>
      </div>
    </section>
  );
}

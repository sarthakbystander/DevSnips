import { useId } from "react";

/** Uses the system palette unless a parent supplies an explicit theme. */

export type IntegrationMarkKind =
  |"square"
  |"ring"
  |"diamond"
  |"triangle"
  |"hexagon"
  |"half"
  |"frame"
  |"dot";

export interface IntegrationNode {
  name: string;
  category: string;
  ring: number;
  mark?: IntegrationMarkKind;
}

export interface IntegrationLink {
  label: string;
  href: string;
}

export interface IntegrationsSectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  product?: string;
  productLabel?: string;
  nodes?: IntegrationNode[];
  link?: IntegrationLink;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const LINK_CLASSES =
  "inline-flex h-9 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] px-4 text-sm font-semibold leading-5 text-[var(--ds-color-foreground)] transition-colors duration-150 ease-out hover:bg-[var(--ds-color-surface-hover)] hover:border-[var(--ds-color-border-strong)] motion-reduce:transition-none " +
  FOCUS_RING;

const DEFAULT_PRODUCT = "DevSnips";

const RING_ONE = 1;

const RING_TWO = RING_ONE + RING_ONE;

const DEFAULT_NODES: IntegrationNode[] = [
  { name: "GitHub", category: "Development", ring: RING_ONE, mark: "square" },
  { name: "Slack", category: "Communication", ring: RING_ONE, mark: "ring" },
  { name: "Linear", category: "Development", ring: RING_TWO, mark: "triangle" },
  { name: "Notion", category: "Documentation", ring: RING_TWO, mark: "frame" },
  { name: "Figma", category: "Design", ring: RING_TWO, mark: "diamond" },
  { name: "Vercel", category: "Platform", ring: RING_TWO, mark: "dot" },
];

/**
 * Invented geometric node glyph drawn in `currentColor`. Decorative -
 * the adjacent name carries the identity - so `aria-hidden`.
 */
function NodeGlyph({ mark }: { mark: IntegrationMarkKind }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="h-4 w-4 shrink-0"
      fill="currentColor"
    >
      {mark === "square" && <rect x="2.5" y="2.5" width="11" height="11" />}
      {mark === "ring" && (
        <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      )}
      {mark === "diamond" && (
        <rect x="3" y="3" width="10" height="10" transform="rotate(45 8 8)" />
      )}
      {mark === "triangle" && <path d="M8 2.5 L14.5 13.5 L1.5 13.5 Z" />}
      {mark === "hexagon" && (
        <path d="M8 1 L13.8 4.5 L13.8 11.5 L8 15 L2.2 11.5 L2.2 4.5 Z" />
      )}
      {mark === "half" && <path d="M8 2 A6 6 0 0 1 8 14 Z" />}
      {mark === "frame" && (
        <rect
          x="2.5"
          y="2.5"
          width="11"
          height="11"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      )}
      {mark === "dot" && <circle cx="8" cy="8" r="3.5" />}
    </svg>
  );
}

/**
 * Decorative connection-line layer. Draws four static hairlines out from
 * the central product node toward the section edges. Purely decorative:
 * `aria-hidden`, behing the nodes,and the section's real content structure is
 * the `<ul>` of named nodes, so reading order stays intact.
 */

function ConnectionLines() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-[var(--ds-color-border)]"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.5"
    >
      <line x1="50" y1="8" x2="50" y2="0" />
      <line x1="50" y1="92" x2="50" y2="100" />
      <line x1="0" y1="46" x2="100" y2="46" />
      <line x1="0" y1="55" x2="100" y2="55" />
    </svg>
  );
}

export function IntegrationsSection({
  eyebrow = "Connected ecosystem",
  title = "DevSnips plugs into the tools your team already runs.",
  description = "One command surface for your whole toolchain - sync, verify,and ship without leaving the tools you already trust.",
  product = DEFAULT_PRODUCT,
  productLabel = "Core system",
  nodes = DEFAULT_NODES,
  link = { label: "Browse 38 integrations", href: "#integrations" },
}: IntegrationsSectionProps) {
  const headingId = useId();
  const outer = nodes.filter((node) => node.ring === RING_ONE);
  const inner = nodes.filter((node) => node.ring === RING_TWO);
  return (
    <section data-material="react-integrations-dark-premium" aria-labelledby={headingId}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-integrations-dark-premium"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-integrations-dark-premium"], [data-material="react-integrations-dark-premium"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-integrations-dark-premium"], [data-material="react-integrations-dark-premium"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-integrations-dark-premium"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-integrations-dark-premium"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-integrations-dark-premium"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-integrations-dark-premium"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-integrations-dark-premium"] :is(button,a):active {translate:0 1px}
[data-material="react-integrations-dark-premium"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-integrations-dark-premium"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-integrations-dark-premium"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-integrations-dark-premium"] {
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
[data-material="react-integrations-dark-premium"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-integrations-dark-premium"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-integrations-dark-premium"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-integrations-dark-premium"] *, [data-material="react-integrations-dark-premium"] *::before, [data-material="react-integrations-dark-premium"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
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
            {title}
          </h2>
          <p className="mt-4 text-[clamp(1rem,0.95rem+0.25vw,1.125rem)] leading-[1.5] text-[var(--ds-color-muted-foreground)]">
            {description}
          </p>
        </div>

        <div className="mt-12 lg:mt-16">
          <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-6 lg:p-8">
            <div className="relative">
              <ConnectionLines />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-elevated)] p-5 text-center sm:col-span-2 lg:col-span-2">
                  <p className="font-[family-name:var(--ds-font-mono)] text-xs uppercase leading-[1.3] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
                    {productLabel}
                  </p>
                  <p className="mt-2 text-xl font-semibold leading-[1.3] tracking-[-0.01em]">
                    {product}
                  </p>
                </div>
                {outer.map((node) => (
                  <div
                    key={node.name}
                    className="flex items-center gap-3 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-4"
                  >
                    <NodeGlyph mark={node.mark ?? "square"} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-5">{node.name}</p>
                      <p className="text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
                        {node.category}
                      </p>
                    </div>
                  </div>
                ))}
                {inner.map((node) => (
                  <div
                    key={node.name}
                    className="flex items-center gap-3 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-4"
                  >
                    <NodeGlyph mark={node.mark ?? "square"} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-5">{node.name}</p>
                      <p className="text-xs leading-[1.4] text-[var(--ds-color-muted-foreground)]">
                        {node.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <a href={link.href} className={LINK_CLASSES}>
              {link.label}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

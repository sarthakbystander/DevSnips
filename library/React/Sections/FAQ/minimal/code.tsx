import { useId, useState } from "react";

/**
 * DevSnips React FAQ — Minimal direction (editorial FAQ composition).
 *
 * The reference composition for the FAQ family: a restrained, editorial
 * question list. A left-aligned header block (eyebrow, heading, lede) sits
 * above a narrow single column of questions (`container-narrow`), each
 * trigger separated by thin 1px hairlines — no cards, no shadows, no
 * decoration (§4.2). Typography and spacing carry the hierarchy; the
 * only accent is the contact link at the foot of the list.
 *
 * The accordion follows the disclosure pattern: a real `<button>` trigger
 * with `aria-expanded` + `aria-controls` wired to a stable, unique panel
 * id,and a `role="region"` panel labelled back by its trigger. At most
 * one item is open at a time,and activating an open item closes it
 * (collapsible). Height animates via the CSS grid-rows trick — no
 * JavaScript measurement —and the closed region is hidden from the
 * accessibility tree and tab order via a discrete `visibility` transition.
 * All transitions are disabled under `prefers-reduced-motion`.
 */

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQSectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: FAQItem[];
  contactLabel?: string;
  contactHref?: string;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]";

const TRIGGER_CLASSES =
  "flex w-full min-w-0 items-center gap-4 px-0 py-4 text-left transition-colors duration-150 ease-out hover:text-[var(--ds-color-foreground)] motion-reduce:transition-none " +
  FOCUS_RING;

const CONTACT_CLASSES =
  "text-sm font-semibold leading-5 text-[var(--ds-color-link)] underline underline-offset-4 transition-colors duration-150 ease-out hover:text-[var(--ds-color-link-hover)] motion-reduce:transition-none " +
  FOCUS_RING;

const CHEVRON =
  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border)] text-[var(--ds-color-muted-foreground)] transition-colors duration-150 ease-out motion-reduce:transition-none";

const DEFAULT_ITEMS: FAQItem[] = [
  {
    question: "Can I use DevSnips snippets in commercial projects?",
    answer:
      "Yes. Every snippet is licensed for commercial use under the MIT license, so you can ship it in client work, internal tools,and open-source projects. The only thing we ask is that you keep attribution where the snippet comment requests it.",
  },
  {
    question: "Do the snippets require a build step?",
    answer:
      "No. Tailwind and Vanilla snippets are copy-paste ready: drop `code.html` into any page with the Tailwind CDN or your own compiled build. React snippets are plain function components — paste the component, or pull it in via your bundler. There is no DevSnips runtime or registry to install.",
  },
  {
    question: "How do the design tokens adapt to my own design system?",
    answer:
      "Every component consumes the `--ds-*` semantic tokens via CSS variables. Define your own values once, or omit the block entirely — each snippet ships with its original values as fallbacks, so it renders correctly standalone and upgrades in place when you add a token layer.",
  },
  {
    question: "Are the React sections accessible out of the box?",
    answer:
      "Yes. Sections ship with semantic landmarks, exactly one heading per section wired through `aria-labelledby`, real buttons for every control, visible focus rings, keyboard-operable accordions,and `prefers-reduced-motion` guards on every transition. The QA suite verifies these per variant, in both themes.",
  },
  {
    question: "How do I keep generated previews in sync with my code?",
    answer:
      "Previews are derived, never hand-edited. Each family ships a generator that transforms the authored `code.tsx` into a self-contained `preview.html`; run it with `--check` in CI to fail on drift. You edit one file — the component — and everything else regenerates.",
  },
  {
    question: "Which browsers do you support?",
    answer:
      "All modern evergreen browsers:the last two versions of Chrome, Edge, Firefox,and Safari. The previews use standard grid, custom-property,and container-query features with no polyfills;the components themselves avoid anything experimental.",
  },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={
        "h-3.5 w-3.5 transition-transform duration-200 ease-out motion-reduce:transition-none " +
        (open ? "rotate-180" : "")
      }
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function FAQSection({
  eyebrow = "Questions, answered.",
  title = "Everything you need to know.",
  description = "Clear answers about using DevSnips in your next project.",
  items = DEFAULT_ITEMS,
  contactLabel = "Read the documentation",
  contactHref = "#docs",
}: FAQSectionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section data-material="react-faq-minimal" aria-labelledby={`${baseId}-heading`}
      className="bg-[var(--ds-color-background)] font-[family-name:var(--ds-font-sans)] text-[var(--ds-color-foreground)]"
    >
      <style>{`[data-material="react-faq-minimal"] {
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
:where(.dark,[data-theme="dark"]) [data-material="react-faq-minimal"], [data-material="react-faq-minimal"]:is(.dark,[data-theme="dark"]) {color-scheme:dark}
:where(.light,[data-theme="light"]) [data-material="react-faq-minimal"], [data-material="react-faq-minimal"]:is(.light,[data-theme="light"]) {color-scheme:light}
[data-material="react-faq-minimal"] :is(h1,h2) {text-wrap:balance;letter-spacing:-.04em}
[data-material="react-faq-minimal"] :is(code,kbd,pre,.font-mono,.tabular-nums) {font-family:var(--mono)}
[data-material="react-faq-minimal"] :focus-visible {outline:2px solid var(--ink);outline-offset:3px}
[data-material="react-faq-minimal"] :is(input:not([type=checkbox],[type=radio]),textarea,select) {min-width:0;max-width:100%}
[data-material="react-faq-minimal"] :is(button,a):active {translate:0 1px}
[data-material="react-faq-minimal"] :is(button,a,input,summary) {transition-duration:240ms}
[data-material="react-faq-minimal"]::before {
  content:""; position:absolute; pointer-events:none; z-index:-1;
  inset:0 0 auto; height:clamp(50px,10vw,112px);
  background:radial-gradient(currentColor .65px,transparent .9px) 0 0/5px 5px;
  opacity:.15; mask-image:linear-gradient(to bottom,#000,transparent);
}
[data-material="react-faq-minimal"]::after {
  content:"08X8S0+010X:"; content:"08X8S0+010X:" / ""; position:absolute; top:12px; right:18px;
  font:10px/1 var(--mono); letter-spacing:.1em; opacity:.22; pointer-events:none;
}
[data-material="react-faq-minimal"] {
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
[data-material="react-faq-minimal"] :is(.uppercase,.tabular-nums){font-family:var(--mono)}
[data-material="react-faq-minimal"] :is(a,button)[class*="inline-flex"][class*="rounded"]{min-height:49px;box-shadow:var(--lift);border-radius:9px}
[data-material="react-faq-minimal"] [class*="bg-[var(--ds-color-surface)]"][class*="rounded"]{box-shadow:var(--lift)}
@media (prefers-reduced-motion:reduce) {
  [data-material="react-faq-minimal"] *, [data-material="react-faq-minimal"] *::before, [data-material="react-faq-minimal"] *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important;translate:none!important}
}`}</style>
      <div className="mx-auto max-w-[768px] px-4 py-[clamp(4rem,3rem+4vw,6rem)] sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase leading-[1.3] tracking-[0.05em] text-[var(--ds-color-muted-foreground)]">
            {eyebrow}
          </p>
          <h2
            id={`${baseId}-heading`}
            className="mt-3 text-[clamp(1.875rem,1.65rem+1vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.02em]"
          >
            {title}
          </h2>
          <p className="mt-4 text-[clamp(1rem,0.95rem+0.25vw,1.125rem)] leading-[1.5] text-[var(--ds-color-muted-foreground)]">
            {description}
          </p>
        </div>

        <ul className="mt-10 border-t border-[var(--ds-color-border)] lg:mt-12">
          {items.map((item, index) => {
            const open = index === openIndex;
            const triggerId = `${baseId}-trigger-${index}`;
            const contentId = `${baseId}-content-${index}`;
            return (
              <li
                key={triggerId}
                className="border-b border-[var(--ds-color-border)] last:border-b-0"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    id={triggerId}
                    aria-expanded={open}
                    aria-controls={contentId}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className={TRIGGER_CLASSES}
                  >
                    <span className="break-words text-base font-medium leading-6">
                      {item.question}
                    </span>
                    <span className={CHEVRON}>
                      <Chevron open={open} />
                    </span>
                  </button>
                </h3>
                <div
                  id={contentId}
                  role="region"
                  aria-labelledby={triggerId}
                  className={
                    "grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none " +
                    (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                  }
                >
                  <div
                    className={
                      "min-h-0 overflow-hidden transition-[visibility] duration-200 motion-reduce:transition-none " +
                      (open ? "visible" : "invisible")
                    }
                  >
                    <div className="break-words pb-6 text-sm leading-6 text-[var(--ds-color-muted-foreground)]">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 lg:mt-12">
          <a href={contactHref} className={CONTACT_CLASSES}>
            {contactLabel}
          </a>
        </div>
      </div>
    </section>
  );
}

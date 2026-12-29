import { useId, useState } from "react";

/* DevSnips React — GooeyMetaballMenu
 * Sharp liquid pill indicator with dynamic white/black text contrast flip and droplet switch.
 */

const TABS = ["Overview", "Motion", "Tokens", "Export"];

export function GooeyMetaballMenu({ delay = 0, className }: GooeyMetaballMenuProps = {}) {
  const filterId = useId().replace(/:/g, "");
  const [activeTab, setActiveTab] = useState(0);
  const [toggleOn, setToggleOn] = useState(false);
  const [animDelay, setAnimDelay] = useState(delay);

  const leftPct = (activeTab / TABS.length) * 100;
  const rightPct = ((TABS.length - 1 - activeTab) / TABS.length) * 100;

  return (
    <div className={`flex flex-col gap-4 ${className ?? ""}`}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* 1. Sharp Liquid Tab Bar with White <-> Black text contrast flip */}
        <div className="min-w-0 p-4 sm:p-[22px] rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex flex-col items-center justify-between gap-[18px] min-h-[168px]">
          <div className="w-full flex justify-between items-center gap-2">
            <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
              01 / LIQUID TAB BAR
            </span>
            <span className="mono text-[11px] text-[var(--ds-color-foreground)] font-semibold">
              {TABS[activeTab]}
            </span>
          </div>

          <div className="relative w-full max-w-[320px] p-1 rounded-full bg-[var(--ds-color-surface)] border border-[var(--ds-color-border-strong)]">
            {/* Gooey pill background layer */}
            <div
              aria-hidden="true"
              className="absolute inset-1 pointer-events-none"
              style={{ filter: `url(#${filterId})` }}
            >
              <div
                className="w-1/4 h-[32px] rounded-full bg-[var(--ds-color-primary)] motion-reduce:transition-none"
                style={{
                  transform: `translateX(${activeTab * 100}%)`,
                  transition: `transform 460ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1)`,
                }}
              />
            </div>

            {/* Base sharp text layer */}
            <div role="tablist" aria-label="Liquid tab selector" className="relative grid grid-cols-4 z-[1]">
              {TABS.map((tab, idx) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === idx}
                  onClick={() => setActiveTab(idx)}
                  className="h-[32px] px-1 border-0 bg-transparent rounded-full text-[11.5px] sm:text-[12px] font-semibold text-[var(--ds-color-foreground)] truncate antialiased focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Clipped high-contrast inverse text layer that sweeps across as the pill moves */}
            <div
              aria-hidden="true"
              className="absolute inset-1 grid grid-cols-4 z-[2] pointer-events-none motion-reduce:transition-none"
              style={{
                clipPath: `inset(0 ${rightPct}% 0 ${leftPct}% round 999px)`,
                transition: `clip-path 460ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1)`,
              }}
            >
              {TABS.map((tab) => (
                <span
                  key={tab}
                  className="h-[32px] px-1 inline-flex items-center justify-center text-[11.5px] sm:text-[12px] font-semibold text-[var(--ds-color-primary-foreground)] truncate"
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>

          <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
            Crisp text contrast flip on pill pass
          </span>
        </div>

        {/* 2. Minimalist Droplet Switch */}
        <div className="min-w-0 p-4 sm:p-[22px] rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex flex-col items-center justify-between gap-[18px] min-h-[168px]">
          <div className="w-full flex justify-between items-center">
            <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
              02 / DROPLET SWITCH
            </span>
            <span
              className={`mono text-[11px] font-semibold ${
                toggleOn ? "text-[var(--ds-color-accent)]" : "text-[var(--ds-color-muted-foreground)]"
              }`}
            >
              {toggleOn ? "DETACHED" : "MERGED"}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={toggleOn}
            aria-label="Gooey droplet switch"
            onClick={() => setToggleOn((v) => !v)}
            className="relative w-[104px] h-[44px] rounded-full border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] p-[5px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            <div className="relative w-full h-full" style={{ filter: `url(#${filterId})` }}>
              <span
                className={`absolute left-[3px] top-[3px] w-[26px] h-[26px] rounded-full motion-reduce:transition-none ${
                  toggleOn ? "bg-[var(--ds-color-accent)]" : "bg-[var(--ds-color-border-strong)]"
                }`}
                style={{
                  transition: `background 280ms ${animDelay}ms ease`,
                }}
              />
              <span
                className={`absolute left-[3px] top-[3px] w-[26px] h-[26px] rounded-full motion-reduce:transition-none ${
                  toggleOn ? "bg-[var(--ds-color-accent)]" : "bg-[var(--ds-color-primary)]"
                }`}
                style={{
                  transform: `translateX(${toggleOn ? 58 : 0}px)`,
                  transition: `transform 440ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1), background 280ms ${animDelay}ms ease`,
                }}
              />
            </div>
          </button>

          <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
            Single feColorMatrix bridge
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <label className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--ds-color-muted-foreground)]">
          Delay {animDelay}ms
          <input
            type="range"
            min={0}
            max={800}
            step={50}
            value={animDelay}
            onChange={(e) => setAnimDelay(Number(e.target.value))}
            className="w-[90px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          />
        </label>
      </div>
    </div>
  );
}

export default GooeyMetaballMenu;

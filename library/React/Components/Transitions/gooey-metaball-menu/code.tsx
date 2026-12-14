import { useId, useState } from "react";

/* DevSnips React — GooeyMetaballMenu
 * Sharp liquid pill indicator with dynamic white/black text contrast flip and droplet switch.
 */

export interface GooeyMetaballMenuProps {
  delay?: number;
  className?: string;
}

const TABS = ["Overview", "Motion", "Tokens", "Export"];

export function GooeyMetaballMenu({ delay = 0, className }: GooeyMetaballMenuProps = {}) {
  const filterId = useId().replace(/:/g, "");
  const [activeTab, setActiveTab] = useState(0);
  const [toggleOn, setToggleOn] = useState(false);
  const [animDelay, setAnimDelay] = useState(delay);

  const leftPct = (activeTab / TABS.length) * 100;
  const rightPct = ((TABS.length - 1 - activeTab) / TABS.length) * 100;

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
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

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
        {/* 1. Sharp Liquid Tab Bar with White <-> Black text contrast flip */}
        <div
          style={{
            padding: 22,
            borderRadius: 12,
            border: "1px solid var(--ds-color-border)",
            background: "var(--ds-color-surface-subtle)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            minHeight: 168,
          }}
        >
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
              01 / LIQUID TAB BAR
            </span>
            <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)", fontWeight: 600 }}>
              {TABS[activeTab]}
            </span>
          </div>

          <div
            style={{
              position: "relative",
              padding: 4,
              borderRadius: 999,
              background: "var(--ds-color-surface)",
              border: "1px solid var(--ds-color-border-strong)",
            }}
          >
            {/* Gooey pill background layer */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 4,
                filter: `url(#${filterId})`,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  width: 74,
                  height: 32,
                  borderRadius: 999,
                  background: "var(--ds-color-primary)",
                  transform: `translateX(${activeTab * 76}px)`,
                  transition: `transform 460ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1)`,
                }}
              />
            </div>

            {/* Base sharp text layer */}
            <div role="tablist" aria-label="Liquid tab selector" style={{ position: "relative", display: "flex", gap: 2, zIndex: 1 }}>
              {TABS.map((tab, idx) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === idx}
                  onClick={() => setActiveTab(idx)}
                  style={{
                    width: 74,
                    height: 32,
                    border: "none",
                    background: "transparent",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--ds-color-foreground)",
                    WebkitFontSmoothing: "antialiased",
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Clipped high-contrast inverse text layer that sweeps across as the pill moves */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 4,
                display: "flex",
                gap: 2,
                zIndex: 2,
                pointerEvents: "none",
                clipPath: `inset(0 ${rightPct}% 0 ${leftPct}% round 999px)`,
                transition: `clip-path 460ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1)`,
              }}
            >
              {TABS.map((tab) => (
                <span
                  key={tab}
                  style={{
                    width: 74,
                    height: 32,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--ds-color-primary-foreground)",
                  }}
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>

          <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
            Crisp text contrast flip on pill pass
          </span>
        </div>

        {/* 2. Minimalist Droplet Switch */}
        <div
          style={{
            padding: 22,
            borderRadius: 12,
            border: "1px solid var(--ds-color-border)",
            background: "var(--ds-color-surface-subtle)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            minHeight: 168,
          }}
        >
          <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
              02 / DROPLET SWITCH
            </span>
            <span className="mono" style={{ fontSize: 11, color: toggleOn ? "var(--ds-color-accent)" : "var(--ds-color-muted-foreground)", fontWeight: 600 }}>
              {toggleOn ? "DETACHED" : "MERGED"}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={toggleOn}
            aria-label="Gooey droplet switch"
            onClick={() => setToggleOn((v) => !v)}
            style={{
              position: "relative",
              width: 104,
              height: 44,
              borderRadius: 999,
              border: "1px solid var(--ds-color-border-strong)",
              background: "var(--ds-color-surface)",
              padding: 5,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div style={{ position: "relative", width: "100%", height: "100%", filter: `url(#${filterId})` }}>
              <span
                style={{
                  position: "absolute",
                  left: 3,
                  top: 3,
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: toggleOn ? "var(--ds-color-accent)" : "var(--ds-color-border-strong)",
                  transition: `background 280ms ${animDelay}ms ease`,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 3,
                  top: 3,
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: toggleOn ? "var(--ds-color-accent)" : "var(--ds-color-primary)",
                  transform: `translateX(${toggleOn ? 58 : 0}px)`,
                  transition: `transform 440ms ${animDelay}ms cubic-bezier(0.34, 1.45, 0.64, 1), background 280ms ${animDelay}ms ease`,
                }}
              />
            </div>
          </button>

          <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
            Single feColorMatrix bridge
          </span>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          Delay {animDelay}ms
          <input type="range" min={0} max={800} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 90 }} />
        </label>
      </div>
    </div>
  );
}

export default GooeyMetaballMenu;

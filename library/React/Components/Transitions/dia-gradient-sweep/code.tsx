import { useEffect, useRef, useState } from "react";

/* DevSnips React — DiaGradientSweep
 * Light & dark mode aware chromatic band sweep with configurable delay.
 */

export interface DiaGradientSweepProps {
  delay?: number;
  className?: string;
}

const PHRASES = ["Ship Kinetic UI.", "Zero Dependencies.", "Pure GPU Motion."];

function buildSweepGradient(pos: number, isDark: boolean) {
  const half = 18;
  const start = pos - half;
  const end = pos + half;
  const solid = isDark ? "#f4efe6" : "#171717";
  const unlit = isDark ? "rgba(244,239,230,0.16)" : "rgba(23,23,23,0.16)";
  const bandColors = ["#ff4d24", "#f59e0b", "#10b981", solid, "#ff4d24"];

  if (start >= 100) {
    return `linear-gradient(90deg, ${solid}, ${solid})`;
  }
  const parts: string[] = [];
  if (start > 0) {
    parts.push(`${solid} 0%`, `${solid} ${start.toFixed(1)}%`);
  }
  bandColors.forEach((c, i) => {
    const pct = start + (i / (bandColors.length - 1)) * (half * 2);
    parts.push(`${c} ${pct.toFixed(1)}%`);
  });
  if (end < 100) {
    parts.push(`${unlit} ${end.toFixed(1)}%`, `${unlit} 100%`);
  }
  return `linear-gradient(90deg, ${parts.join(", ")})`;
}

export function DiaGradientSweep({ delay = 0, className }: DiaGradientSweepProps = {}) {
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(-18);
  const [runId, setRunId] = useState(0);
  const [animDelay, setAnimDelay] = useState(delay);
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute("data-theme") === "dark");
  const rafRef = useRef(0);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPos(120);
      return;
    }
    setPos(-18);
    let start: number | null = null;
    const duration = 1250;
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const timer = setTimeout(() => {
      const tick = (now: number) => {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / duration);
        const p = -18 + easeInOutCubic(t) * 138;
        setPos(p);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    }, animDelay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(rafRef.current);
    };
  }, [idx, runId, animDelay]);

  const triggerNext = () => {
    setIdx((i) => (i + 1) % PHRASES.length);
    setRunId((r) => r + 1);
  };

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        onClick={triggerNext}
        style={{
          padding: "44px 28px",
          borderRadius: 12,
          border: "1px solid var(--ds-color-border)",
          background: "var(--ds-color-surface-subtle)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          CHROMATIC BAND SWEEP // CLICK TO CYCLE
        </span>
        <h2
          style={{
            fontSize: "clamp(28px, 5vw, 44px)",
            fontWeight: 700,
            letterSpacing: "-0.035em",
            lineHeight: 1.1,
            color: "transparent",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            backgroundImage: buildSweepGradient(pos, isDark),
            textAlign: "center",
          }}
        >
          {PHRASES[idx]}
        </h2>
        <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)" }}>
          Zero-motion-library rAF gradient sweep
        </span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {PHRASES.map((phrase, i) => (
            <button
              key={phrase}
              type="button"
              onClick={() => { setIdx(i); setRunId((r) => r + 1); }}
              className="mono"
              style={{
                padding: "6px 12px",
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${idx === i ? "var(--ds-color-accent)" : "var(--ds-color-border)"}`,
                background: idx === i ? "var(--ds-color-accent-soft)" : "var(--ds-color-surface-subtle)",
                color: idx === i ? "var(--ds-color-foreground)" : "var(--ds-color-muted-foreground)",
              }}
            >
              {phrase}
            </button>
          ))}
        </div>
        <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          Delay {animDelay}ms
          <input type="range" min={0} max={1000} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 90 }} />
        </label>
      </div>
    </div>
  );
}

export default DiaGradientSweep;

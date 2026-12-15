import { useEffect, useRef, useState } from "react";

/* DevSnips React — DiaGradientSweep
 * Light & dark mode aware chromatic band sweep with configurable delay.
 */

const PHRASES = ["Ship Kinetic UI.", "Zero Dependencies.", "Pure GPU Motion."];

function buildSweepGradient(pos) {
  const half = 18;
  const start = pos - half;
  const end = pos + half;
  const solid = "var(--ds-color-foreground)";
  const unlit = "color-mix(in srgb, var(--ds-color-foreground) 16%, transparent)";
  const bandColors = [
    "var(--ds-color-accent)",
    "color-mix(in srgb, var(--ds-color-accent) 70%, var(--ds-color-foreground))",
    "color-mix(in srgb, var(--ds-color-accent) 40%, var(--ds-color-foreground))",
    solid,
    "var(--ds-color-accent)",
  ];

  if (start >= 100) {
    return `linear-gradient(90deg, ${solid}, ${solid})`;
  }
  const parts = [];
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
    let start = null;
    const duration = 1250;
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const timer = setTimeout(() => {
      const tick = (now) => {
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
    <div className={`flex flex-col gap-3.5 ${className ?? ""}`}>
      <div
        onClick={triggerNext}
        className="px-7 py-11 rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex flex-col items-center justify-center gap-3.5 cursor-pointer select-none"
      >
        <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
          CHROMATIC BAND SWEEP // CLICK TO CYCLE
        </span>
        <h2
          className="text-[clamp(28px,5vw,44px)] font-bold tracking-[-0.035em] leading-[1.1] text-transparent bg-clip-text text-center"
          style={{
            WebkitBackgroundClip: "text",
            backgroundImage: buildSweepGradient(pos),
          }}
        >
          {PHRASES[idx]}
        </h2>
        <span className="mono text-[11px] text-[var(--ds-color-accent)]">
          Zero-motion-library rAF gradient sweep
        </span>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2.5">
        <div className="flex gap-2 flex-wrap">
          {PHRASES.map((phrase, i) => (
            <button
              key={phrase}
              type="button"
              onClick={() => { setIdx(i); setRunId((r) => r + 1); }}
              className={`mono px-3 py-1.5 text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                idx === i
                  ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]"
                  : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]"
              }`}
            >
              {phrase}
            </button>
          ))}
        </div>
        <label className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--ds-color-muted-foreground)]">
          Delay {animDelay}ms
          <input
            type="range"
            min={0}
            max={1000}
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

export default DiaGradientSweep;

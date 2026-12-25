import { useEffect, useRef, useState } from "react";

/* DevSnips React — GlyphMatrixReveal
 * Light & dark mode aware glyph matrix with custom color wheel picker and delay.
 */

const GLYPHS = "01·•+*/\\<>=";
const SWATCHES = ["#ff4d24", "#10b981", "#3b82f6", "#a855f7", "#f59e0b"];

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "59, 130, 246";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function GlyphMatrixReveal({ delay = 0, className }: GlyphMatrixRevealProps = {}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const [glyphColor, setGlyphColor] = useState("#ff4d24");
  const [unlocked, setUnlocked] = useState(false);
  const [animDelay, setAnimDelay] = useState(delay);
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute("data-theme") === "dark");

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cellSize = 15;
    let cols = 0;
    let rows = 0;
    let cells = [];
    let alphas = [];
    let raf = 0;
    let last = 0;
    let stopped = false;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cellSize);
      rows = Math.ceil(h / cellSize);
      cells = Array.from({ length: cols * rows }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      alphas = Array.from({ length: cols * rows }, () => 0.1 + Math.random() * 0.32);
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${cellSize - 2}px ui-monospace, monospace`;
      ctx.textBaseline = "top";

      const baseRgb = hexToRgb(glyphColor);
      const idleRgb = isDark ? "190, 184, 174" : "64, 64, 64";
      const ptr = pointerRef.current;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const px = x * cellSize + cellSize / 2;
          const py = y * cellSize + cellSize / 2;
          let boost = 0;
          if (ptr.active) {
            const dist = Math.hypot(px - ptr.x, py - ptr.y);
            boost = Math.max(0, 1 - dist / 110) * 0.65;
          }
          const a = Math.min(0.95, alphas[i] + boost);
          ctx.fillStyle = boost > 0.18 ? `rgba(${baseRgb}, ${a})` : `rgba(${idleRgb}, ${a * 0.55})`;
          ctx.fillText(cells[i], x * cellSize, y * cellSize);
        }
      }
    };

    const tick = (t) => {
      if (stopped) return;
      if (t - last >= 75 + animDelay * 0.25) {
        last = t;
        const total = cols * rows;
        const mutations = Math.max(1, Math.floor(total * 0.06));
        for (let n = 0; n < mutations; n++) {
          const i = Math.floor(Math.random() * total);
          cells[i] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          alphas[i] = 0.1 + Math.random() * 0.32;
        }
        draw();
      }
      raf = requestAnimationFrame(tick);
    };

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const onVisibilityChange = () => {
      if (stopped || reducedMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    resize();
    draw();
    if (!reducedMotion && !document.hidden) {
      raf = requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ro.disconnect();
    };
  }, [glyphColor, isDark, animDelay]);

  const handleToggleLock = () => {
    if (animDelay > 0) {
      setTimeout(() => setUnlocked((u) => !u), animDelay);
    } else {
      setUnlocked((u) => !u);
    }
  };

  return (
    <div className={`flex flex-col gap-3.5 ${className ?? ""}`}>
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
        }}
        onMouseLeave={() => { pointerRef.current.active = false; }}
        onClick={handleToggleLock}
        className="relative h-60 rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] overflow-hidden cursor-pointer select-none"
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none"
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(10,10,10,0.82) 15%, transparent 72%)"
              : "radial-gradient(circle, rgba(255,255,255,0.86) 15%, transparent 72%)",
          }}
        >
          <span
            className="mono text-[11px] px-2.5 py-1 rounded-full border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] font-semibold"
            style={{
              color: unlocked ? "var(--ds-color-success)" : glyphColor,
            }}
          >
            {unlocked ? "SIGNAL LOCKED // 200 OK" : "HOVER FIELD · CLICK TO LOCK"}
          </span>
          <div className="text-[24px] font-bold tracking-[-0.02em] text-[var(--ds-color-foreground)]">
            {unlocked ? "Payload Decrypted" : "Interactive Glyph Matrix"}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <label className="mono inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] rounded-[6px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)] cursor-pointer">
            <span>Color</span>
            <input
              type="color"
              aria-label="Choose glyph color"
              value={glyphColor}
              onChange={(e) => setGlyphColor(e.target.value)}
              className="w-[22px] h-[22px] border-0 p-0 bg-transparent cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
            />
            <span>{glyphColor.toUpperCase()}</span>
          </label>
          {SWATCHES.map((sw) => (
            <button
              key={sw}
              type="button"
              aria-label={`Select color ${sw}`}
              onClick={() => setGlyphColor(sw)}
              className={`w-[22px] h-[22px] rounded-full transition-transform motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                glyphColor.toLowerCase() === sw
                  ? "border-2 border-[var(--ds-color-foreground)]"
                  : "border border-[var(--ds-color-border-strong)]"
              }`}
              style={{ background: sw }}
            />
          ))}
        </div>

        <label className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--ds-color-muted-foreground)]">
          Delay {animDelay}ms
          <input
            type="range"
            min={0}
            max={800}
            step={50}
            value={animDelay}
            onChange={(e) => setAnimDelay(Number(e.target.value))}
            className="w-[80px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          />
        </label>
      </div>
    </div>
  );
}

export default GlyphMatrixReveal;

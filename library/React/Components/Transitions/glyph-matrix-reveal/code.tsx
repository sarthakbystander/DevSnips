import { useEffect, useRef, useState } from "react";

/* DevSnips React — GlyphMatrixReveal
 * Light & dark mode aware glyph matrix with custom color wheel picker and delay.
 */

export interface GlyphMatrixRevealProps {
  delay?: number;
  className?: string;
}

const GLYPHS = "01·•+*/\\<>=";
const SWATCHES = ["#ff4d24", "#10b981", "#3b82f6", "#a855f7", "#f59e0b"];

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "59, 130, 246";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function GlyphMatrixReveal({ delay = 0, className }: GlyphMatrixRevealProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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
    let cells: string[] = [];
    let alphas: number[] = [];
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

    const tick = (t: number) => {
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

    resize();
    draw();
    raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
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
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
        }}
        onMouseLeave={() => { pointerRef.current.active = false; }}
        onClick={handleToggleLock}
        style={{
          position: "relative",
          height: 240,
          borderRadius: 12,
          border: "1px solid var(--ds-color-border)",
          background: "var(--ds-color-surface-subtle)",
          overflow: "hidden",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            pointerEvents: "none",
            background: isDark
              ? "radial-gradient(circle, rgba(10,10,10,0.82) 15%, transparent 72%)"
              : "radial-gradient(circle, rgba(255,255,255,0.86) 15%, transparent 72%)",
          }}
        >
          <span
            className="mono"
            style={{
              fontSize: 11,
              padding: "4px 10px",
              borderRadius: 99,
              border: "1px solid var(--ds-color-border-strong)",
              background: "var(--ds-color-surface)",
              color: unlocked ? "var(--ds-color-success)" : glyphColor,
              fontWeight: 600,
            }}
          >
            {unlocked ? "SIGNAL LOCKED // 200 OK" : "HOVER FIELD · CLICK TO LOCK"}
          </span>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--ds-color-foreground)" }}>
            {unlocked ? "Payload Decrypted" : "Interactive Glyph Matrix"}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <label
            className="mono"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              fontSize: 11,
              borderRadius: 6,
              border: "1px solid var(--ds-color-border-strong)",
              background: "var(--ds-color-surface-subtle)",
              color: "var(--ds-color-foreground)",
              cursor: "pointer",
            }}
          >
            <span>Color</span>
            <input
              type="color"
              aria-label="Choose glyph color"
              value={glyphColor}
              onChange={(e) => setGlyphColor(e.target.value)}
              style={{ width: 22, height: 22, border: "none", padding: 0, background: "transparent", cursor: "pointer" }}
            />
            <span>{glyphColor.toUpperCase()}</span>
          </label>
          {SWATCHES.map((sw) => (
            <button
              key={sw}
              type="button"
              aria-label={`Select color ${sw}`}
              onClick={() => setGlyphColor(sw)}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: sw,
                border: glyphColor.toLowerCase() === sw ? "2px solid var(--ds-color-foreground)" : "1px solid var(--ds-color-border-strong)",
              }}
            />
          ))}
        </div>

        <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          Delay {animDelay}ms
          <input type="range" min={0} max={800} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 80 }} />
        </label>
      </div>
    </div>
  );
}

export default GlyphMatrixReveal;

import { useEffect, useState } from "react";

/* DevSnips React — SplitFlapBoard
 * 3D mechanical split-flap board with >10 character support, auto-sizing cells, and light/dark mode.
 */

export interface SplitFlapBoardProps {
  defaultText?: string;
  delay?: number;
  className?: string;
}

const WORDS = ["DEVSNIPS", "HELLO WORLD!", "DESIGN TOKENS", "SHIPPING LIVE 24/7"];
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-!/ ";

function FlapCell({
  target,
  delay = 0,
  cellW,
  cellH,
  fontPx,
}: {
  target: string;
  delay?: number;
  cellW: number;
  cellH: number;
  fontPx: number;
}) {
  const [current, setCurrent] = useState(target);
  const [prev, setPrev] = useState(target);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    if (current === target) return;
    let step = 0;
    const maxSteps = 5;
    let timer: ReturnType<typeof setTimeout>;

    const startTimer = setTimeout(() => {
      const tick = () => {
        step += 1;
        if (step < maxSteps) {
          const next = CHARS[Math.floor(Math.random() * CHARS.length)];
          setCurrent((old) => {
            setPrev(old);
            return next;
          });
          setFlipKey((k) => k + 1);
          timer = setTimeout(tick, 70);
        } else {
          setCurrent((old) => {
            setPrev(old);
            return target;
          });
          setFlipKey((k) => k + 1);
        }
      };
      tick();
    }, delay);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(timer);
    };
  }, [target, delay]);

  return (
    <div
      style={{
        position: "relative",
        width: cellW,
        height: cellH,
        borderRadius: Math.max(4, Math.round(cellW * 0.16)),
        background: "var(--ds-color-surface)",
        border: "1px solid var(--ds-color-border-strong)",
        perspective: 320,
        overflow: "hidden",
        boxShadow: "var(--ds-shadow-sm)",
        transition: "width 180ms ease, height 180ms ease",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0 0 50% 0",
          overflow: "hidden",
          background: "var(--ds-color-surface-subtle)",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <span className="mono" style={{ fontSize: fontPx, fontWeight: 700, lineHeight: 1, transform: "translateY(50%)", color: "var(--ds-color-foreground)" }}>
          {current}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          inset: "50% 0 0 0",
          overflow: "hidden",
          background: "var(--ds-color-surface)",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
        }}
      >
        <span className="mono" style={{ fontSize: fontPx, fontWeight: 700, lineHeight: 1, transform: "translateY(-50%)", color: "var(--ds-color-foreground)" }}>
          {current}
        </span>
      </div>

      {flipKey > 0 && (
        <div
          key={flipKey}
          style={{
            position: "absolute",
            inset: "0 0 50% 0",
            overflow: "hidden",
            background: "var(--ds-color-surface-hover)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            transformOrigin: "bottom center",
            animation: "flap-fold 120ms ease-in forwards",
            backfaceVisibility: "hidden",
          }}
        >
          <span className="mono" style={{ fontSize: fontPx, fontWeight: 700, lineHeight: 1, transform: "translateY(50%)", color: "var(--ds-color-accent)" }}>
            {prev}
          </span>
        </div>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 2, background: "var(--ds-color-border-strong)", zIndex: 4 }} />
    </div>
  );
}

export function SplitFlapBoard({ defaultText = "DEVSNIPS", delay = 0, className }: SplitFlapBoardProps = {}) {
  const [text, setText] = useState(defaultText);
  const [animDelay, setAnimDelay] = useState(delay);

  const clean = text.toUpperCase().replace(/[^A-Z0-9\-!/ ]/g, " ").slice(0, 24);
  const length = Math.max(8, clean.length);
  const boardWord = clean.padEnd(length, " ");

  // Auto-size cells based on character count
  const cellW = length <= 10 ? 44 : length <= 14 ? 36 : length <= 18 ? 30 : 25;
  const cellH = Math.round(cellW * 1.42);
  const fontPx = Math.round(cellW * 0.62);

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <style>{`
        @keyframes flap-fold {
          0% { transform: rotateX(0deg); opacity: 1; }
          100% { transform: rotateX(-92deg); opacity: 0.2; }
        }
      `}</style>

      <div
        style={{
          padding: 24,
          borderRadius: 12,
          border: "1px solid var(--ds-color-border)",
          background: "var(--ds-color-surface-subtle)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", gap: length > 14 ? 4 : 6, flexWrap: "wrap", justifyContent: "center", maxWidth: "100%" }}>
          {boardWord.split("").map((ch, idx) => (
            <FlapCell key={idx} target={ch} delay={animDelay + idx * 35} cellW={cellW} cellH={cellH} fontPx={fontPx} />
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", alignItems: "center", width: "100%" }}>
          <input
            type="text"
            maxLength={24}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type up to 24 chars..."
            aria-label="Custom split-flap text"
            className="mono"
            style={{
              padding: "6px 12px",
              fontSize: 12,
              borderRadius: 6,
              border: "1px solid var(--ds-color-border-strong)",
              background: "var(--ds-color-surface)",
              color: "var(--ds-color-foreground)",
              width: 220,
            }}
          />
          {WORDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setText(w)}
              className="mono"
              style={{
                padding: "6px 10px",
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${text.toUpperCase() === w ? "var(--ds-color-accent)" : "var(--ds-color-border)"}`,
                background: text.toUpperCase() === w ? "var(--ds-color-accent-soft)" : "var(--ds-color-surface)",
                color: "var(--ds-color-foreground)",
              }}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          {length} cells · Auto-sizing ({cellW}×{cellH}px)
        </span>
        <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          Delay {animDelay}ms
          <input type="range" min={0} max={800} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 80 }} />
        </label>
      </div>
    </div>
  );
}

export default SplitFlapBoard;

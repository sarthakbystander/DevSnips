import { useEffect, useState } from "react";

/* DevSnips React — SplitFlapBoard
 * 3D mechanical split-flap board with >10 character support, auto-sizing cells, and light/dark mode.
 */

const WORDS = ["DEVSNIPS", "HELLO WORLD!", "DESIGN TOKENS", "SHIPPING LIVE 24/7"];
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-!/ ";

function FlapCell({
  target,
  delay = 0,
  cellW,
  cellH,
  fontPx,
}) {
  const [current, setCurrent] = useState(target);
  const [prev, setPrev] = useState(target);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    if (current === target) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPrev(current);
      setCurrent(target);
      return;
    }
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
      className="relative bg-[var(--ds-color-surface)] border border-[var(--ds-color-border-strong)] [perspective:320px] overflow-hidden shadow-[var(--ds-shadow-sm)] transition-[width,height] duration-[180ms] ease-in-out motion-reduce:transition-none"
      style={{
        width: cellW,
        height: cellH,
        borderRadius: Math.max(4, Math.round(cellW * 0.16)),
      }}
    >
      <div className="absolute inset-x-0 top-0 bottom-1/2 overflow-hidden bg-[var(--ds-color-surface-subtle)] flex items-end justify-center">
        <span className="mono font-bold leading-none translate-y-1/2 text-[var(--ds-color-foreground)]" style={{ fontSize: fontPx }}>
          {current}
        </span>
      </div>

      <div className="absolute inset-x-0 top-1/2 bottom-0 overflow-hidden bg-[var(--ds-color-surface)] flex items-start justify-center">
        <span className="mono font-bold leading-none -translate-y-1/2 text-[var(--ds-color-foreground)]" style={{ fontSize: fontPx }}>
          {current}
        </span>
      </div>

      {flipKey > 0 && (
        <div
          key={flipKey}
          className="absolute inset-x-0 top-0 bottom-1/2 overflow-hidden bg-[var(--ds-color-surface-hover)] flex items-end justify-center origin-bottom [backface-visibility:hidden] motion-reduce:animate-none"
          style={{
            animation: "flap-fold 120ms ease-in forwards",
          }}
        >
          <span className="mono font-bold leading-none translate-y-1/2 text-[var(--ds-color-accent)]" style={{ fontSize: fontPx }}>
            {prev}
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[var(--ds-color-border-strong)] z-[4]" />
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
    <div className={`flex flex-col gap-4 ${className ?? ""}`}>
      <style>{`
        @keyframes flap-fold {
          0% { transform: rotateX(0deg); opacity: 1; }
          100% { transform: rotateX(-92deg); opacity: 0.2; }
        }
      `}</style>

      <div className="p-6 rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex flex-col items-center gap-[18px]">
        <div className={`flex flex-wrap justify-center max-w-full ${length > 14 ? "gap-1" : "gap-1.5"}`}>
          {boardWord.split("").map((ch, idx) => (
            <FlapCell key={idx} target={ch} delay={animDelay + idx * 35} cellW={cellW} cellH={cellH} fontPx={fontPx} />
          ))}
        </div>

        <div className="flex gap-2 flex-wrap justify-center items-center w-full">
          <input
            type="text"
            maxLength={24}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type up to 24 chars..."
            aria-label="Custom split-flap text"
            className="mono px-3 py-1.5 text-[12px] rounded-[6px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] w-[220px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          />
          {WORDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setText(w)}
              className={`mono px-2.5 py-1.5 text-[11px] rounded-[6px] border text-[var(--ds-color-foreground)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                text.toUpperCase() === w
                  ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)]"
                  : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)]"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2.5">
        <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
          {length} cells · Auto-sizing ({cellW}×{cellH}px)
        </span>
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

export default SplitFlapBoard;

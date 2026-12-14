import { useRef, useState } from "react";

/* DevSnips React — CornerPeelCompare
 * Precision 0% to 100% split-curtain comparison.
 */

export interface CornerPeelCompareProps {
  className?: string;
}

function IconArrowLeftRight({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 3 4 7l4 4" />
      <path d="M4 7h16" />
      <path d="m16 21 4-4-4-4" />
      <path d="M20 17H4" />
    </svg>
  );
}

function CompareSurface({ variant, clipRightPct }: { variant: "dark" | "light"; clipRightPct?: number }) {
  const isDark = variant === "dark";
  const bg = isDark ? "#09090b" : "#fafaf9";
  const fg = isDark ? "#fafaf9" : "#09090b";
  const muted = isDark ? "#a1a1aa" : "#52525b";
  const badgeBg = isDark ? "#18181b" : "#e4e4e7";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: bg,
        color: fg,
        padding: 28,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        clipPath: clipRightPct !== undefined ? `inset(0 ${clipRightPct}% 0 0)` : undefined,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="mono" style={{ fontSize: 11, padding: "4px 9px", borderRadius: 5, background: badgeBg, color: fg, fontWeight: 600 }}>
          WHITE TEXT // BLACK
        </span>
        <span className="mono" style={{ fontSize: 11, padding: "4px 9px", borderRadius: 5, background: badgeBg, color: fg, fontWeight: 600 }}>
          BLACK TEXT // WHITE
        </span>
      </div>
      <div style={{ textAlign: "center", margin: "auto 0" }}>
        <div style={{ fontSize: "clamp(28px, 4.8vw, 44px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, textTransform: "uppercase" }}>
          Black &amp; White Contrast
        </div>
        <p style={{ fontSize: 13, color: muted, marginTop: 10 }}>
          Drag all the way from 0% to 100% for full closure.
        </p>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="mono" style={{ fontSize: 11, color: muted }}>#FAFAF9 ON #09090B</span>
        <span className="mono" style={{ fontSize: 11, color: muted }}>#09090B ON #FAFAF9</span>
      </div>
    </div>
  );
}

export function CornerPeelCompare({ className }: CornerPeelCompareProps = {}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [split, setSplit] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(0, Math.min(100, pct)));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        ref={boxRef}
        role="slider"
        tabIndex={0}
        aria-label="Split curtain comparing white text on black and black text on white"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(split)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { e.preventDefault(); setSplit((s) => Math.max(0, s - 5)); }
          else if (e.key === "ArrowRight") { e.preventDefault(); setSplit((s) => Math.min(100, s + 5)); }
          else if (e.key === "Home") { e.preventDefault(); setSplit(0); }
          else if (e.key === "End") { e.preventDefault(); setSplit(100); }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          setIsDragging(true);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => { if (draggingRef.current) updateFromClientX(e.clientX); }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{
          position: "relative",
          height: 256,
          borderRadius: 12,
          border: "1px solid var(--ds-color-border-strong)",
          overflow: "hidden",
          cursor: "ew-resize",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        <CompareSurface variant="light" />
        <CompareSurface variant="dark" clipRightPct={100 - split} />

        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${split}%`,
            width: 2,
            transform: "translateX(-50%)",
            background: "var(--ds-color-accent)",
            pointerEvents: "none",
            transition: isDragging ? "none" : "left 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: isDragging ? "translate(-50%, -50%) scale(1.06)" : "translate(-50%, -50%) scale(1)",
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--ds-color-accent)",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 4px 16px rgba(0,0,0,0.45)",
              transition: "transform 160ms ease",
            }}
          >
            <IconArrowLeftRight size={15} />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
          SPLIT: {Math.round(split)}%
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          {[0, 25, 50, 75, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSplit(v)}
              className="mono"
              style={{
                padding: "5px 9px",
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${Math.round(split) === v ? "var(--ds-color-accent)" : "var(--ds-color-border)"}`,
                background: Math.round(split) === v ? "var(--ds-color-accent-soft)" : "var(--ds-color-surface-subtle)",
                color: "var(--ds-color-foreground)",
              }}
            >
              {v}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CornerPeelCompare;

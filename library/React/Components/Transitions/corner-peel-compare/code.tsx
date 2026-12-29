import { useRef, useState } from "react";

/* DevSnips React — CornerPeelCompare
 * Precision 0% to 100% split-curtain comparison.
 */

function IconArrowLeftRight({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 3 4 7l4 4" />
      <path d="M4 7h16" />
      <path d="m16 21 4-4-4-4" />
      <path d="M20 17H4" />
    </svg>
  );
}

function CompareSurface({ variant, clipRightPct }) {
  const isDark = variant === "dark";

  return (
    <div
      className={`absolute inset-0 p-7 flex flex-col justify-between pointer-events-none ${
        isDark
          ? "bg-[var(--ds-color-foreground)] text-[var(--ds-color-surface)]"
          : "bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)]"
      }`}
      style={{
        clipPath: clipRightPct !== undefined ? `inset(0 ${clipRightPct}% 0 0)` : undefined,
      }}
    >
      <div className="flex justify-between items-center">
        <span
          className={`mono text-[11px] px-[9px] py-1 rounded-[5px] font-semibold ${
            isDark
              ? "bg-[color-mix(in_srgb,var(--ds-color-surface)_14%,var(--ds-color-foreground))] text-[var(--ds-color-surface)]"
              : "bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)]"
          }`}
        >
          INVERSE // DARK
        </span>
        <span
          className={`mono text-[11px] px-[9px] py-1 rounded-[5px] font-semibold ${
            isDark
              ? "bg-[color-mix(in_srgb,var(--ds-color-surface)_14%,var(--ds-color-foreground))] text-[var(--ds-color-surface)]"
              : "bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)]"
          }`}
        >
          SURFACE // LIGHT
        </span>
      </div>
      <div className="text-center my-auto">
        <div className="text-[clamp(28px,4.8vw,44px)] font-extrabold tracking-[-0.04em] leading-[1.05] uppercase">
          Black &amp; White Contrast
        </div>
        <p
          className={`text-[13px] mt-2.5 ${
            isDark
              ? "text-[color-mix(in_srgb,var(--ds-color-surface)_65%,var(--ds-color-foreground))]"
              : "text-[var(--ds-color-muted-foreground)]"
          }`}
        >
          Drag all the way from 0% to 100% for full closure.
        </p>
      </div>
      <div className="flex justify-between items-center">
        <span
          className={`mono text-[11px] ${
            isDark
              ? "text-[color-mix(in_srgb,var(--ds-color-surface)_65%,var(--ds-color-foreground))]"
              : "text-[var(--ds-color-muted-foreground)]"
          }`}
        >
          FOREGROUND SURFACE
        </span>
        <span
          className={`mono text-[11px] ${
            isDark
              ? "text-[color-mix(in_srgb,var(--ds-color-surface)_65%,var(--ds-color-foreground))]"
              : "text-[var(--ds-color-muted-foreground)]"
          }`}
        >
          BASE SURFACE
        </span>
      </div>
    </div>
  );
}

export function CornerPeelCompare({ className }: CornerPeelCompareProps = {}) {
  const boxRef = useRef(null);
  const draggingRef = useRef(false);
  const [split, setSplit] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const updateFromClientX = (clientX) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(0, Math.min(100, pct)));
  };

  const endDrag = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className={`flex flex-col gap-3.5 ${className ?? ""}`}>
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
        className="relative h-80 sm:h-96 rounded-[12px] border border-[var(--ds-color-border-strong)] overflow-hidden cursor-ew-resize select-none touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a52736] dark:focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
      >
        <CompareSurface variant="light" />
        <CompareSurface variant="dark" clipRightPct={100 - split} />

        <div
          className={`absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-[#a52736] dark:bg-[#dc2626] pointer-events-none motion-reduce:transition-none ${
            isDragging ? "transition-none" : "transition-[left] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          }`}
          style={{ left: `${split}%` }}
        >
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36px] h-[36px] rounded-full bg-[#a52736] dark:bg-[#dc2626] text-white grid place-items-center shadow-[0_4px_16px_rgba(0,0,0,0.45)] transition-transform duration-150 ease-in-out motion-reduce:transition-none ${
              isDragging ? "scale-[1.06]" : "scale-100"
            }`}
          >
            <IconArrowLeftRight size={15} />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2.5">
        <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
          SPLIT: {Math.round(split)}%
        </span>
        <div className="flex gap-1.5">
          {[0, 25, 50, 75, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSplit(v)}
              className={`mono px-[9px] py-[5px] text-[11px] rounded-[6px] border text-[var(--ds-color-foreground)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a52736] dark:focus-visible:ring-[#dc2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                Math.round(split) === v
                  ? "border-[#a52736] bg-[#a52736]/10 dark:border-[#dc2626] dark:bg-[#dc2626]/18"
                  : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)]"
              }`}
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

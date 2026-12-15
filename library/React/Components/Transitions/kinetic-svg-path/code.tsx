import { useEffect, useRef, useState } from "react";

/* DevSnips React — KineticSvgPath
 * Light & dark mode aware with configurable delay.
 */

// --- Inlined UI Icons ---
function IconRotateCcw({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function KineticSvgPath({ delay = 0, className }: KineticSvgPathProps = {}) {
  const stageRef = useRef(null)
  const [inView, setInView] = useState(false)
  const [replayKey, setReplayKey] = useState(0)
  const [circlePinned, setCirclePinned] = useState(false)
  const [strikePinned, setStrikePinned] = useState(false)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleReplay = () => {
    setInView(true)
    setCirclePinned(false)
    setStrikePinned(false)
    setReplayKey((k) => k + 1)
  }

  const [animDelay, setAnimDelay] = useState(delay);

  return (
    <div className={`flex flex-col gap-4 ${className ?? ''}`} ref={stageRef}>
      <style>{`
        @keyframes ksp-draw {
          from { stroke-dashoffset: 1; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes ksp-marker {
          from { transform: scaleX(0) skewX(-6deg); }
          to { transform: scaleX(1) skewX(-6deg); }
        }
        .ksp-draw-path {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
        }
        .ksp-draw-path.is-active {
          animation: ksp-draw 1150ms cubic-bezier(0.33, 1, 0.68, 1) forwards;
        }
        .ksp-arrow-path {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
        }
        .ksp-arrow-path.is-active {
          animation: ksp-draw 900ms 850ms cubic-bezier(0.33, 1, 0.68, 1) forwards;
        }
        .ksp-marker-highlight {
          transform-origin: left center;
          transform: scaleX(0) skewX(-6deg);
        }
        .ksp-marker-highlight.is-active {
          animation: ksp-marker 850ms 450ms cubic-bezier(0.33, 1, 0.68, 1) forwards;
        }
        .ksp-hover-path {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          transition: stroke-dashoffset 850ms cubic-bezier(0.33, 1, 0.68, 1);
        }
        .ksp-hover-path-delayed {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          transition: stroke-dashoffset 650ms 260ms cubic-bezier(0.33, 1, 0.68, 1);
        }
        .ksp-trigger:hover .ksp-hover-path,
        .ksp-trigger:focus-visible .ksp-hover-path,
        .ksp-trigger[data-pinned='true'] .ksp-hover-path,
        .ksp-trigger:hover .ksp-hover-path-delayed,
        .ksp-trigger:focus-visible .ksp-hover-path-delayed,
        .ksp-trigger[data-pinned='true'] .ksp-hover-path-delayed {
          stroke-dashoffset: 0;
        }
        @media (prefers-reduced-motion: reduce) {
          .ksp-draw-path,
          .ksp-arrow-path,
          .ksp-hover-path,
          .ksp-hover-path-delayed {
            animation: none !important;
            transition: none !important;
            stroke-dashoffset: 0 !important;
          }
          .ksp-marker-highlight {
            animation: none !important;
            transform: scaleX(1) skewX(-6deg) !important;
          }
        }
      `}</style>

      <div
        key={replayKey}
        className="p-7 rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex flex-col gap-6"
      >
        <p className="text-[22px] leading-[1.9] font-medium tracking-[-0.015em] text-[var(--ds-color-foreground)]">
          Build{' '}
          <span className="relative inline-block text-[var(--ds-color-foreground)]">
            zero-dependency
            <svg
              viewBox="0 0 180 14"
              fill="none"
              aria-hidden="true"
              className="absolute left-0 -bottom-[3px] w-full h-[11px] overflow-visible"
            >
              <path
                pathLength={1}
                d="M2 8 Q 16 2, 30 8 T 58 8 T 86 8 T 114 8 T 142 8 T 178 8"
                stroke="var(--ds-color-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                className={`ksp-draw-path motion-reduce:animate-none ${inView ? 'is-active' : ''}`}
              />
            </svg>
          </span>{' '}
          interfaces with{' '}
          <span className="relative inline-block px-1.5 z-[1] text-[var(--ds-color-foreground)]">
            <span
              aria-hidden="true"
              className={`ksp-marker-highlight motion-reduce:animate-none absolute inset-y-[3px] inset-x-0 bg-[color-mix(in_oklab,var(--ds-color-accent)_28%,transparent)] rounded-[4px] -z-[1] ${inView ? 'is-active' : ''}`}
            />
            marker sweep
          </span>{' '}
          that feel{' '}
          <button
            type="button"
            data-pinned={circlePinned}
            onClick={() => setCirclePinned((v) => !v)}
            className="ksp-trigger relative inline-block px-2 bg-transparent border-0 text-[length:inherit] font-[inherit] text-[var(--ds-color-foreground)] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            tactile
            <svg
              viewBox="0 0 100 44"
              fill="none"
              aria-hidden="true"
              className="absolute -inset-y-1 -inset-x-2 w-[calc(100%+16px)] h-[calc(100%+8px)] pointer-events-none"
            >
              <path
                pathLength={1}
                d="M14 26 C 8 10, 40 4, 72 8 C 96 11, 96 34, 68 38 C 36 42, 6 35, 18 16"
                stroke="var(--ds-color-warning, var(--ds-color-accent))"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="ksp-hover-path motion-reduce:transition-none"
              />
            </svg>
          </button>{' '}
          instead of{' '}
          <button
            type="button"
            data-pinned={strikePinned}
            onClick={() => setStrikePinned((v) => !v)}
            className="ksp-trigger relative inline-block bg-transparent border-0 text-[length:inherit] font-[inherit] text-[var(--ds-color-muted-foreground)] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            generic templates
            <svg
              viewBox="0 0 190 24"
              fill="none"
              aria-hidden="true"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-5 pointer-events-none"
            >
              <path
                pathLength={1}
                d="M2 13 L 188 8"
                stroke="var(--ds-color-accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="ksp-hover-path motion-reduce:transition-none"
              />
              <path
                pathLength={1}
                d="M8 17 L 182 13"
                stroke="var(--ds-color-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="ksp-hover-path-delayed motion-reduce:transition-none"
              />
            </svg>
          </button>
          .
        </p>

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <svg width="46" height="24" viewBox="0 0 46 24" fill="none" aria-hidden="true">
              <path
                pathLength={1}
                d="M3 19 C 16 19, 28 14, 41 6 M 33 4 L 42 6 L 39 14"
                stroke="var(--ds-color-success)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`ksp-arrow-path motion-reduce:animate-none ${inView ? 'is-active' : ''}`}
              />
            </svg>
            <span className="mono text-[12px] text-[var(--ds-color-muted-foreground)]">
              Hover or click &ldquo;tactile&rdquo; / &ldquo;generic templates&rdquo; to draw
            </span>
          </div>

          <button
            type="button"
            onClick={handleReplay}
            className="mono px-3.5 py-[7px] text-[12px] rounded-[6px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-subtle)] inline-flex items-center gap-1.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            <IconRotateCcw size={13} />
            Replay Sequence
          </button>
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
            className="w-[85px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          />
        </label>
      </div>
    </div>
  )
}

export default KineticSvgPath;

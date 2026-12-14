import { useEffect, useRef, useState } from "react";

/* DevSnips React — KineticSvgPath
 * Light & dark mode aware with configurable delay.
 */

export interface KineticSvgPathProps {
  delay?: number;
  className?: string;
}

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
    <div className={className} ref={stageRef} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
        style={{
          padding: 28,
          borderRadius: 12,
          border: '1px solid var(--ds-color-border)',
          background: 'var(--ds-color-surface-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <p style={{ fontSize: 22, lineHeight: 1.9, fontWeight: 500, letterSpacing: '-0.015em', color: 'var(--ds-color-foreground)' }}>
          Build{' '}
          <span style={{ position: 'relative', display: 'inline-block', color: 'var(--ds-color-foreground)' }}>
            zero-dependency
            <svg
              viewBox="0 0 180 14"
              fill="none"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                bottom: -3,
                width: '100%',
                height: 11,
                overflow: 'visible',
              }}
            >
              <path
                pathLength={1}
                d="M2 8 Q 16 2, 30 8 T 58 8 T 86 8 T 114 8 T 142 8 T 178 8"
                stroke="var(--ds-color-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                className={`ksp-draw-path ${inView ? 'is-active' : ''}`}
              />
            </svg>
          </span>{' '}
          interfaces with{' '}
          <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px', zIndex: 1, color: 'var(--ds-color-foreground)' }}>
            <span
              aria-hidden="true"
              className={`ksp-marker-highlight ${inView ? 'is-active' : ''}`}
              style={{
                position: 'absolute',
                inset: '3px 0',
                background: 'color-mix(in oklab, var(--ds-color-accent) 28%, transparent)',
                borderRadius: 4,
                zIndex: -1,
              }}
            />
            marker sweep
          </span>{' '}
          that feel{' '}
          <button
            type="button"
            data-pinned={circlePinned}
            onClick={() => setCirclePinned((v) => !v)}
            className="ksp-trigger"
            style={{
              position: 'relative',
              display: 'inline-block',
              padding: '0 8px',
              background: 'none',
              border: 'none',
              fontSize: 'inherit',
              fontWeight: 'inherit',
              color: 'var(--ds-color-foreground)',
            }}
          >
            tactile
            <svg
              viewBox="0 0 100 44"
              fill="none"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '-4px -8px',
                width: 'calc(100% + 16px)',
                height: 'calc(100% + 8px)',
                pointerEvents: 'none',
              }}
            >
              <path
                pathLength={1}
                d="M14 26 C 8 10, 40 4, 72 8 C 96 11, 96 34, 68 38 C 36 42, 6 35, 18 16"
                stroke="#f59e0b"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="ksp-hover-path"
              />
            </svg>
          </button>{' '}
          instead of{' '}
          <button
            type="button"
            data-pinned={strikePinned}
            onClick={() => setStrikePinned((v) => !v)}
            className="ksp-trigger"
            style={{
              position: 'relative',
              display: 'inline-block',
              background: 'none',
              border: 'none',
              fontSize: 'inherit',
              fontWeight: 'inherit',
              color: '#9c968c',
            }}
          >
            generic templates
            <svg
              viewBox="0 0 190 24"
              fill="none"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: '100%',
                height: 20,
                pointerEvents: 'none',
              }}
            >
              <path
                pathLength={1}
                d="M2 13 L 188 8"
                stroke="var(--ds-color-accent)"
                strokeWidth="2.4"
                strokeLinecap="round"
                className="ksp-hover-path"
              />
              <path
                pathLength={1}
                d="M8 17 L 182 13"
                stroke="var(--ds-color-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="ksp-hover-path-delayed"
              />
            </svg>
          </button>
          .
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="46" height="24" viewBox="0 0 46 24" fill="none" aria-hidden="true">
              <path
                pathLength={1}
                d="M3 19 C 16 19, 28 14, 41 6 M 33 4 L 42 6 L 39 14"
                stroke="var(--ds-color-success)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`ksp-arrow-path ${inView ? 'is-active' : ''}`}
              />
            </svg>
            <span className="mono" style={{ fontSize: 12, color: '#9c968c' }}>
              Hover or click &ldquo;tactile&rdquo; / &ldquo;generic templates&rdquo; to draw
            </span>
          </div>

          <button
            type="button"
            onClick={handleReplay}
            className="mono"
            style={{
              padding: '7px 14px',
              fontSize: 12,
              borderRadius: 6,
              border: '1px solid var(--ds-color-border-strong)',
              background: 'var(--ds-color-surface-subtle)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <IconRotateCcw size={13} />
            Replay Sequence
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <label className="mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--ds-color-muted-foreground)' }}>
          Delay {animDelay}ms
          <input type="range" min={0} max={800} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 85 }} />
        </label>
      </div>
    </div>
  )
}

export default KineticSvgPath;

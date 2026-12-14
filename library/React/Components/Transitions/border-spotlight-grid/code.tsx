import { useRef, useState } from "react";

/* DevSnips React — BorderSpotlightGrid
 * Light & dark mode aware with configurable delay.
 */

export interface BorderSpotlightGridProps {
  delay?: number;
  className?: string;
}

const ITEMS = [
  { id: '01', title: 'Border Mask', desc: '1px border-box radial glow clipped cleanly to cell edges.' },
  { id: '02', title: 'Reticle Lock', desc: 'Corner crosshairs track the active cell in a single accent.' },
  { id: '03', title: 'Surface Wash', desc: 'Subtle ambient glow illuminates the hovered card surface.' },
  { id: '04', title: 'Border Beam', desc: 'Traveling mask-composite beam in 1 or 2 cohesive tones.' },
]

export function BorderSpotlightGrid({ delay = 0, className }: BorderSpotlightGridProps = {}) {
  const gridRef = useRef(null)
  const cardRefs = useRef([])
  const [pointer, setPointer] = useState({ x: -999, y: -999, active: false })
  const [lockBox, setLockBox] = useState(null)
  const [activeIdx, setActiveIdx] = useState(null)
  const [beamOn, setBeamOn] = useState(true)
  const [toneMode, setToneMode] = useState('dual') // 'single' | 'dual'

  const primaryColor = 'var(--ds-color-accent)'
  const secondaryColor =
    toneMode === 'dual'
      ? 'color-mix(in srgb, var(--ds-color-accent) 45%, var(--ds-color-foreground))'
      : 'var(--ds-color-accent)'

  const handleMove = (e) => {
    const rect = gridRef.current?.getBoundingClientRect()
    if (!rect) return
    setPointer({
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
      active: true,
    })
  }

  const lockToCard = (idx) => {
    const gridRect = gridRef.current?.getBoundingClientRect()
    const cardRect = cardRefs.current[idx]?.getBoundingClientRect()
    if (!gridRect || !cardRect) return
    setActiveIdx(idx)
    setLockBox({
      x: cardRect.left - gridRect.left,
      y: cardRect.top - gridRect.top,
      w: cardRect.width,
      h: cardRect.height,
    })
  }

  const [animDelay, setAnimDelay] = useState(delay);

  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <style>{`
        @keyframes bs-beam-spin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .bs-beam-spinner {
          animation: bs-beam-spin 3.2s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .bs-beam-spinner {
            animation: none;
          }
        }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <span className="mono" style={{ fontSize: 11, color: 'var(--ds-color-muted-foreground)' }}>
          {pointer.active ? `PTR [ ${pointer.x}px, ${pointer.y}px ]` : 'HOVER CELLS TO TRACK'}
        </span>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {[
            ['single', '1-Color'],
            ['dual', '2-Tone'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setToneMode(k)}
              className="mono"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${toneMode === k ? 'var(--ds-color-accent)' : 'var(--ds-color-border)'}`,
                background: toneMode === k ? 'var(--ds-color-accent-soft)' : 'var(--ds-color-surface-subtle)',
                color: toneMode === k ? 'var(--ds-color-foreground)' : 'var(--ds-color-muted-foreground)',
              }}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setBeamOn((b) => !b)}
            className="mono"
            style={{
              padding: '5px 10px',
              fontSize: 11,
              borderRadius: 6,
              border: `1px solid ${beamOn ? 'var(--ds-color-accent)' : 'var(--ds-color-border)'}`,
              background: beamOn ? 'var(--ds-color-accent-soft)' : 'var(--ds-color-surface-subtle)',
              color: beamOn ? 'var(--ds-color-foreground)' : 'var(--ds-color-muted-foreground)',
            }}
          >
            Beam: {beamOn ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div
        ref={gridRef}
        onMouseMove={handleMove}
        onMouseLeave={() => {
          setPointer((p) => ({ ...p, active: false }))
          setLockBox(null)
          setActiveIdx(null)
        }}
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 10,
          padding: 10,
          borderRadius: 12,
          background: 'var(--ds-color-surface-subtle)',
          border: '1px solid var(--ds-color-border)',
        }}
      >
        {/* Corner Reticle Overlay (cohesive accent color) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            zIndex: 5,
            left: lockBox ? lockBox.x : 10,
            top: lockBox ? lockBox.y : 10,
            width: lockBox ? lockBox.w : 120,
            height: lockBox ? lockBox.h : 80,
            opacity: lockBox ? 1 : 0,
            transition:
              'left 260ms cubic-bezier(0.22, 1, 0.36, 1), top 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
          }}
        >
          {[
            { top: -6, left: -4 },
            { top: -6, right: -4 },
            { bottom: -6, left: -4 },
            { bottom: -6, right: -4 },
          ].map((pos, i) => (
            <span
              key={i}
              className="mono"
              style={{
                position: 'absolute',
                ...pos,
                fontSize: 13,
                lineHeight: 1,
                color: primaryColor,
              }}
            >
              +
            </span>
          ))}
        </div>

        {ITEMS.map((item, idx) => {
          const cardEl = cardRefs.current[idx]
          const localX = pointer.x - (cardEl?.offsetLeft || 0)
          const localY = pointer.y - (cardEl?.offsetTop || 0)
          const isFocused = activeIdx === idx

          return (
            <div
              key={item.id}
              ref={(el) => (cardRefs.current[idx] = el)}
              onMouseEnter={() => lockToCard(idx)}
              style={{
                position: 'relative',
                borderRadius: 9,
                padding: 1,
                overflow: 'hidden',
                background: pointer.active
                  ? `radial-gradient(240px circle at ${localX}px ${localY}px, ${primaryColor}, ${secondaryColor} 28%, var(--ds-color-border) 64%)`
                  : 'var(--ds-color-border)',
              }}
            >
              {/* Mask-Composite Traveling Border Beam */}
              {beamOn && isFocused && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 9,
                    padding: 1,
                    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    maskComposite: 'exclude',
                    WebkitMaskComposite: 'xor',
                    pointerEvents: 'none',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="bs-beam-spinner"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: '210%',
                      aspectRatio: '1',
                      background: `conic-gradient(from 0deg, transparent 0 285deg, ${secondaryColor} 325deg, ${primaryColor} 360deg)`,
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  position: 'relative',
                  borderRadius: 8,
                  background: 'var(--ds-color-surface)',
                  padding: 18,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  zIndex: 1,
                  overflow: 'hidden',
                }}
              >
                {/* Soft Surface Radial Wash */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    opacity: isFocused ? 1 : 0,
                    transition: 'opacity 220ms ease',
                    background: `radial-gradient(220px circle at ${localX}px ${localY}px, color-mix(in oklab, var(--ds-color-accent) 12%, transparent), transparent 70%)`,
                  }}
                />

                <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ds-color-accent)' }}>
                    {item.id}
                  </span>
                  <span className="mono" style={{ fontSize: 10, color: 'var(--ds-color-muted-foreground)' }}>
                    1PX BORDER
                  </span>
                </div>
                <div style={{ position: 'relative', fontSize: 16, fontWeight: 600, color: 'var(--ds-color-foreground)' }}>
                  {item.title}
                </div>
                <p style={{ position: 'relative', fontSize: 13, color: 'var(--ds-color-muted-foreground)', lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            </div>
          )
        })}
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

export default BorderSpotlightGrid;

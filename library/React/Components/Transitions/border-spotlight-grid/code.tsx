import { useRef, useState } from "react";

/* DevSnips React — BorderSpotlightGrid
 * Light & dark mode aware with configurable delay.
 */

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
    <div className={`flex flex-col gap-3 ${className ?? ''}`}>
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

      <div className="flex justify-between items-center flex-wrap gap-2">
        <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
          {pointer.active ? `PTR [ ${pointer.x}px, ${pointer.y}px ]` : 'HOVER CELLS TO TRACK'}
        </span>

        <div className="flex gap-1.5 items-center">
          {[
            ['single', '1-Color'],
            ['dual', '2-Tone'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setToneMode(k)}
              className={`mono px-2.5 py-[5px] text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                toneMode === k
                  ? 'border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]'
                  : 'border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]'
              }`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setBeamOn((b) => !b)}
            className={`mono px-2.5 py-[5px] text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
              beamOn
                ? 'border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]'
                : 'border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]'
            }`}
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
        className="relative grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5 p-2.5 rounded-[12px] bg-[var(--ds-color-surface-subtle)] border border-[var(--ds-color-border)]"
      >
        {/* Corner Reticle Overlay (cohesive accent color) */}
        <div
          aria-hidden="true"
          className={`absolute pointer-events-none z-[5] transition-[left,top,width,height,opacity] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            lockBox ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            left: lockBox ? lockBox.x : 10,
            top: lockBox ? lockBox.y : 10,
            width: lockBox ? lockBox.w : 120,
            height: lockBox ? lockBox.h : 80,
          }}
        >
          {[
            '-top-1.5 -left-1',
            '-top-1.5 -right-1',
            '-bottom-1.5 -left-1',
            '-bottom-1.5 -right-1',
          ].map((posClass, i) => (
            <span
              key={i}
              className={`mono absolute ${posClass} text-[13px] leading-none text-[var(--ds-color-accent)]`}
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
              className="relative rounded-[9px] p-px overflow-hidden"
              style={{
                background: pointer.active
                  ? `radial-gradient(240px circle at ${localX}px ${localY}px, ${primaryColor}, ${secondaryColor} 28%, var(--ds-color-border) 64%)`
                  : 'var(--ds-color-border)',
              }}
            >
              {/* Mask-Composite Traveling Border Beam */}
              {beamOn && isFocused && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[9px] p-px pointer-events-none overflow-hidden"
                  style={{
                    mask: 'linear-gradient(rgb(255 255 255) 0 0) content-box, linear-gradient(rgb(255 255 255) 0 0)',
                    WebkitMask: 'linear-gradient(rgb(255 255 255) 0 0) content-box, linear-gradient(rgb(255 255 255) 0 0)',
                    maskComposite: 'exclude',
                    WebkitMaskComposite: 'xor',
                  }}
                >
                  <div
                    className="bs-beam-spinner absolute left-1/2 top-1/2 w-[210%] aspect-square"
                    style={{
                      background: `conic-gradient(from 0deg, transparent 0 285deg, ${secondaryColor} 325deg, ${primaryColor} 360deg)`,
                    }}
                  />
                </div>
              )}

              <div className="relative rounded-[8px] bg-[var(--ds-color-surface)] p-[18px] h-full flex flex-col gap-[7px] z-[1] overflow-hidden">
                {/* Soft Surface Radial Wash */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-[220ms] ease-in-out motion-reduce:transition-none ${
                    isFocused ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background: `radial-gradient(220px circle at ${localX}px ${localY}px, color-mix(in oklab, var(--ds-color-accent) 12%, transparent), transparent 70%)`,
                  }}
                />

                <div className="relative flex justify-between items-center">
                  <span className="mono text-[11px] text-[var(--ds-color-accent)]">
                    {item.id}
                  </span>
                  <span className="mono text-[10px] text-[var(--ds-color-muted-foreground)]">
                    1PX BORDER
                  </span>
                </div>
                <div className="relative text-[16px] font-semibold text-[var(--ds-color-foreground)]">
                  {item.title}
                </div>
                <p className="relative text-[13px] text-[var(--ds-color-muted-foreground)] leading-normal">
                  {item.desc}
                </p>
              </div>
            </div>
          )
        })}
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
            className="w-[85px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] rounded"
          />
        </label>
      </div>
    </div>
  )
}

export default BorderSpotlightGrid;

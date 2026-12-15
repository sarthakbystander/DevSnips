import { useRef, useState } from "react";

/* DevSnips React — CircularViewTransition
 * Light & dark mode aware with configurable delay.
 */

const THEME_KEYS = ['obsidian', 'paper', 'blueprint']

const THEMES = {
  obsidian,
  paper,
  blueprint,
}

const SHAPES = ['circle', 'diamond', 'hexagon', 'star']

function buildClipPaths(shape, cx, cy, w, h) {
  const pt = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`
  const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))

  if (shape === 'diamond') {
    const r = Math.max(cx, w - cx) + Math.max(cy, h - cy) + 8
    return [
      `polygon(${Array(4).fill(pt(cx, cy)).join(', ')})`,
      `polygon(${pt(cx, cy - r)}, ${pt(cx + r, cy)}, ${pt(cx, cy + r)}, ${pt(cx - r, cy)})`,
    ]
  }

  if (shape === 'hexagon') {
    const r = maxR / 0.82
    const verts = Array.from({ length: 6 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 3
      return pt(cx + r * Math.cos(a), cy + r * Math.sin(a))
    })
    return [
      `polygon(${Array(6).fill(pt(cx, cy)).join(', ')})`,
      `polygon(${verts.join(', ')})`,
    ]
  }

  if (shape === 'star') {
    const r = maxR / 0.4
    const starPts = (rad) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        const rr = i % 2 === 0 ? rad : rad * 0.44
        return pt(cx + rr * Math.cos(a), cy + rr * Math.sin(a))
      }).join(', ')
    return [`polygon(${starPts(2)})`, `polygon(${starPts(r)})`]
  }

  return [`circle(0px at ${pt(cx, cy)})`, `circle(${(maxR + 4).toFixed(1)}px at ${pt(cx, cy)})`]
}

export function CircularViewTransition({ delay = 0, className }: CircularViewTransitionProps = {}) {
  const [themeKey, setThemeKey] = useState('obsidian')
  const [shape, setShape] = useState('circle')
  const [wipe, setWipe] = useState(null)
  const containerRef = useRef(null)

  const getNextThemeKey = (fromKey = themeKey) =>
    THEME_KEYS[(THEME_KEYS.indexOf(fromKey) + 1) % THEME_KEYS.length]

  const triggerReveal = (nextKey, event, nextShape = shape) => {
    if (nextKey === themeKey) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setWipe(null)
      setThemeKey(nextKey)
      return
    }

    const rect = containerRef.current?.getBoundingClientRect()
    const w = rect?.width || 560
    const h = rect?.height || 270
    const fromCenter = !event || event.clientX === 0 && event.clientY === 0
    const x = rect && !fromCenter ? event.clientX - rect.left : w / 2
    const y = rect && !fromCenter ? event.clientY - rect.top : h / 2
    const [fromClip, toClip] = buildClipPaths(nextShape, x, y, w, h)

    // Keep the previous theme rendered underneath while the new theme wipes over it
    const baseThemeKey = wipe ? wipe.nextThemeKey : themeKey
    setWipe({ prevThemeKey: baseThemeKey, nextThemeKey: nextKey, fromClip, toClip, key: Date.now() })
    setThemeKey(nextKey)
  }

  const baseThemeKey = wipe ? wipe.prevThemeKey : themeKey
  const baseTheme = THEMES[baseThemeKey]
  const activeTheme = THEMES[themeKey]

  const [animDelay, setAnimDelay] = useState(delay);

  return (
    <div className={`flex flex-col gap-3.5 ${className ?? ''}`}>
      <style>{`
        @keyframes cvt-shape-wipe {
          from { clip-path: var(--from-clip); }
          to { clip-path: var(--to-clip); }
        }
      `}</style>

      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        aria-label="Click anywhere to trigger multi-shape origin wipe"
        onClick={(e) => triggerReveal(getNextThemeKey(themeKey), e)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            triggerReveal(getNextThemeKey(themeKey), null)
          }
        }}
        className="relative overflow-hidden rounded-[12px] min-h-[270px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
        style={{
          border: `1px solid ${activeTheme.border}`,
          background: baseTheme.bg,
          color: baseTheme.text,
        }}
      >
        {/* Base Layer (holds OLD theme during the wipe) */}
        <div className="relative z-[1] p-[26px]" style={{ background: baseTheme.bg, color: baseTheme.text }}>
          <PreviewInner theme={baseTheme} themeKey={baseThemeKey} shape={shape} animDelay={animDelay} setAnimDelay={setAnimDelay} />
        </div>

        {/* Expanding New-Theme Wipe Layer */}
        {wipe && (
          <div
            key={wipe.key}
            onAnimationEnd={() => setWipe(null)}
            className="absolute inset-0 pointer-events-none p-[26px] z-[2] motion-reduce:animate-none"
            style={{
              background: activeTheme.bg,
              color: activeTheme.text,
              '--from-clip': wipe.fromClip,
              '--to-clip': wipe.toClip,
              animation: `cvt-shape-wipe 620ms ${animDelay}ms ${shape === 'star' ? 'cubic-bezier(0.25, 0.8, 0.25, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)'} forwards`,
            }}
          >
            <PreviewInner theme={activeTheme} themeKey={themeKey} shape={shape} animDelay={animDelay} setAnimDelay={setAnimDelay} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2.5">
        <div className="flex gap-1.5 items-center flex-wrap">
          <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)] mr-1">
            Shape:
          </span>
          {SHAPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setShape(s)
                triggerReveal(getNextThemeKey(themeKey), null, s)
              }}
              className={`mono px-2.5 py-[5px] text-[11px] rounded-[6px] border capitalize transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                shape === s
                  ? 'border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]'
                  : 'border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              type="button"
              onClick={(e) => triggerReveal(key, e)}
              className={`mono px-2.5 py-[5px] text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                themeKey === key
                  ? 'border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]'
                  : 'border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function PreviewInner({ theme, themeKey, shape, animDelay, setAnimDelay }) {
  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex justify-between items-center">
        <span
          className="mono text-[11px] px-2.5 py-1 rounded-full"
          style={{
            border: `1px solid ${theme.border}`,
            background: theme.card,
            color: theme.accent,
          }}
        >
          {themeKey.toUpperCase()} // {shape.toUpperCase()}
        </span>
        <span className="mono text-[11px]" style={{ color: theme.muted }}>
          Click canvas anywhere
        </span>
      </div>

      <div>
        <h3 className="text-[22px] font-bold tracking-[-0.02em] mb-1.5">
          Coordinate-Aware Polygon &amp; Iris Reveal
        </h3>
        <p className="text-[14px] max-w-[480px] leading-[1.55]" style={{ color: theme.muted }}>
          Origin-locked clip-path wipe expanding smoothly from your exact click coordinates over the previous state.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {['01 / Exact Origin', '02 / 4 Shapes', '03 / Zero Deps'].map((item) => (
          <div
            key={item}
            className="mono px-3 py-[11px] rounded-[8px] text-[12px] font-medium"
            style={{
              border: `1px solid ${theme.border}`,
              background: theme.card,
            }}
          >
            {item}
          </div>
        ))}
      </div>
      <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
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

export default CircularViewTransition;

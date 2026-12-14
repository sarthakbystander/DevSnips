import { useRef, useState } from "react";

/* DevSnips React — CircularViewTransition
 * Light & dark mode aware with configurable delay.
 */

export interface CircularViewTransitionProps {
  delay?: number;
  className?: string;
}

const THEME_KEYS = ['obsidian', 'paper', 'blueprint']

const THEMES = {
  obsidian: {
    label: 'Obsidian',
    bg: '#0b0b0d',
    card: '#141418',
    border: '#27272e',
    text: '#f4efe6',
    muted: '#98938b',
    accent: '#ff4d24',
  },
  paper: {
    label: 'Paper',
    bg: '#f4efe6',
    card: '#ffffff',
    border: '#dad2c2',
    text: '#161412',
    muted: '#5c574e',
    accent: '#d93814',
  },
  blueprint: {
    label: 'Blueprint',
    bg: '#071221',
    card: '#0c1c33',
    border: '#1a365d',
    text: '#e2eeff',
    muted: '#8db4e0',
    accent: '#2ee59d',
  },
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
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 12,
          border: `1px solid ${activeTheme.border}`,
          background: baseTheme.bg,
          color: baseTheme.text,
          minHeight: 270,
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        {/* Base Layer (holds OLD theme during the wipe) */}
        <div style={{ position: 'relative', zIndex: 1, padding: 26, background: baseTheme.bg, color: baseTheme.text }}>
          <PreviewInner theme={baseTheme} themeKey={baseThemeKey} shape={shape} />
        </div>

        {/* Expanding New-Theme Wipe Layer */}
        {wipe && (
          <div
            key={wipe.key}
            onAnimationEnd={() => setWipe(null)}
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: activeTheme.bg,
              color: activeTheme.text,
              padding: 26,
              '--from-clip': wipe.fromClip,
              '--to-clip': wipe.toClip,
              animation: `cvt-shape-wipe 620ms ${shape === 'star' ? 'cubic-bezier(0.25, 0.8, 0.25, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)'} forwards`,
              zIndex: 2,
            }}
          >
            <PreviewInner theme={activeTheme} themeKey={themeKey} shape={shape} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ds-color-muted-foreground)', marginRight: 4 }}>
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
              className="mono"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${shape === s ? 'var(--ds-color-accent)' : 'var(--ds-color-border)'}`,
                background: shape === s ? 'var(--ds-color-accent-soft)' : 'var(--ds-color-surface-subtle)',
                color: shape === s ? 'var(--ds-color-foreground)' : 'var(--ds-color-muted-foreground)',
                textTransform: 'capitalize',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              type="button"
              onClick={(e) => triggerReveal(key, e)}
              className="mono"
              style={{
                padding: '5px 10px',
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${themeKey === key ? 'var(--ds-color-accent)' : 'var(--ds-color-border)'}`,
                background: themeKey === key ? 'var(--ds-color-accent-soft)' : 'var(--ds-color-surface-subtle)',
                color: themeKey === key ? 'var(--ds-color-foreground)' : 'var(--ds-color-muted-foreground)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function PreviewInner({ theme, themeKey, shape }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          className="mono"
          style={{
            fontSize: 11,
            padding: '4px 10px',
            borderRadius: 999,
            border: `1px solid ${theme.border}`,
            background: theme.card,
            color: theme.accent,
          }}
        >
          {themeKey.toUpperCase()} // {shape.toUpperCase()}
        </span>
        <span className="mono" style={{ fontSize: 11, color: theme.muted }}>
          Click canvas anywhere
        </span>
      </div>

      <div>
        <h3 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 6 }}>
          Coordinate-Aware Polygon &amp; Iris Reveal
        </h3>
        <p style={{ fontSize: 14, color: theme.muted, maxWidth: 480, lineHeight: 1.55 }}>
          Origin-locked clip-path wipe expanding smoothly from your exact click coordinates over the previous state.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
        {['01 / Exact Origin', '02 / 4 Shapes', '03 / Zero Deps'].map((item) => (
          <div
            key={item}
            className="mono"
            style={{
              padding: '11px 12px',
              borderRadius: 8,
              border: `1px solid ${theme.border}`,
              background: theme.card,
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            {item}
          </div>
        ))}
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

export default CircularViewTransition;

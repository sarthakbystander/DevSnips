import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Droplets, Expand, Moon, Sparkles, Sun } from 'lucide-react'
import {
  CartoonGlovePaintbrush,
  VIEWBOX_H,
  VIEWBOX_W,
  ZIGZAG_STROKE_PATH,
  type ThemeMode,
} from './PaintbrushSwitchThemeTransition'
import {
  CartoonStickerIcon,
  STICKER_SIZE_OPTIONS,
  STICKER_TRAIL_STOPS,
  STICKER_VARIANT_OPTIONS,
  getStickerForSlot,
  getStickerMultiplier,
  updateStickerElement,
  type StickerSize,
  type StickerVariant,
} from './PaintbrushStickers'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface WatercolorPaintbrushThemeTransitionProps {
  /** Initial theme displayed in the preview stage */
  defaultTheme?: ThemeMode
  /** Unhurried Apple-style transition duration in seconds (default 3.0s) */
  duration?: number
  /** Show cartoon stars & stickers trailing off the brush */
  stickersEnabled?: boolean
  /** Initial sticker size preset */
  defaultStickerSize?: StickerSize
  /** Initial sticker style pack */
  defaultStickerVariant?: StickerVariant
  /** Callback when a theme switch finishes */
  onThemeChange?: (theme: ThemeMode) => void
  /** Optional handler to trigger a full-viewport watercolor View Transition */
  onFullscreenToggle?: (nextTheme: ThemeMode) => void
  /** Compact mode for gallery cards */
  compact?: boolean
  className?: string
}

/**
 * Velvety Apple-style ease: gentle start, unhurried glide, long soft settle.
 */
export function appleWatercolorEase(t: number): number {
  return 1 - Math.pow(1 - t, 2.35)
}

/**
 * Normalized stroke progress positions (0..1 along ZIGZAG_STROKE_PATH) where
 * watercolor pigment blooms spawn directly underneath the moving brush tip.
 */
export const WATERCOLOR_BLOOM_STOPS = [
  { at: 0.05, rx: 12, ry: 8, tintDark: 'rgba(99,102,241,0.22)', tintLight: 'rgba(148,163,184,0.26)' },
  { at: 0.13, rx: 15, ry: 9, tintDark: 'rgba(56,189,248,0.16)', tintLight: 'rgba(203,213,225,0.32)' },
  { at: 0.21, rx: 14, ry: 9, tintDark: 'rgba(129,140,248,0.20)', tintLight: 'rgba(191,219,254,0.28)' },
  { at: 0.31, rx: 16, ry: 10, tintDark: 'rgba(99,102,241,0.18)', tintLight: 'rgba(226,232,240,0.34)' },
  { at: 0.41, rx: 18, ry: 11, tintDark: 'rgba(71,85,105,0.26)', tintLight: 'rgba(199,210,254,0.26)' },
  { at: 0.50, rx: 15, ry: 9, tintDark: 'rgba(56,189,248,0.15)', tintLight: 'rgba(203,213,225,0.30)' },
  { at: 0.60, rx: 16, ry: 10, tintDark: 'rgba(129,140,248,0.19)', tintLight: 'rgba(219,234,254,0.28)' },
  { at: 0.69, rx: 18, ry: 11, tintDark: 'rgba(99,102,241,0.16)', tintLight: 'rgba(226,232,240,0.32)' },
  { at: 0.78, rx: 15, ry: 10, tintDark: 'rgba(71,85,105,0.22)', tintLight: 'rgba(199,210,254,0.24)' },
  { at: 0.87, rx: 17, ry: 10, tintDark: 'rgba(56,189,248,0.14)', tintLight: 'rgba(203,213,225,0.28)' },
  { at: 0.94, rx: 16, ry: 10, tintDark: 'rgba(99,102,241,0.15)', tintLight: 'rgba(226,232,240,0.26)' },
] as const

/**
 * Updates a bloom DOM element strictly from the current eased stroke progress `eased`
 * so blooms never drift ahead or lag behind the brush tip.
 */
export function updateBloomElement(
  el: HTMLSpanElement | null,
  eased: number,
  at: number,
) {
  if (!el) return
  const age = eased - at
  const life = 0.28
  if (age <= 0 || age >= life) {
    el.style.opacity = '0'
    return
  }
  const p = age / life
  // Quick bloom in (0..0.22), slow soft dry-out fade (0.22..1)
  const opacity =
    p < 0.22 ? (p / 0.22) * 0.85 : Math.max(0, 0.85 * (1 - (p - 0.22) / 0.78))
  const scale = 0.45 + Math.pow(p, 0.65) * 0.95
  el.style.opacity = `${opacity}`
  el.style.transform = `translate(-50%, -50%) scale(${scale})`
}

function WatercolorCardSurface({
  theme,
  compact,
  animating,
  stickersOn,
  stickerSize,
  stickerVariant,
  onToggleStickers,
  onSizeChange,
  onVariantChange,
  onTrigger,
  onFullscreenToggle,
}: {
  theme: ThemeMode
  compact: boolean
  animating: boolean
  stickersOn: boolean
  stickerSize: StickerSize
  stickerVariant: StickerVariant
  onToggleStickers: () => void
  onSizeChange: (size: StickerSize) => void
  onVariantChange: (variant: StickerVariant) => void
  onTrigger: () => void
  onFullscreenToggle?: (nextTheme: ThemeMode) => void
}) {
  const isDark = theme === 'dark'

  return (
    <div
      className={cn(
        'w-full rounded-2xl border',
        isDark
          ? 'border-white/10 bg-[#09090b] text-white'
          : 'border-zinc-900/10 bg-[#fafafa] text-zinc-950',
        compact ? 'min-h-[210px] p-4' : 'p-7',
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg border',
              isDark
                ? 'border-white/15 bg-white/5 text-white'
                : 'border-zinc-900/10 bg-zinc-900/5 text-zinc-900',
            )}
          >
            {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </span>
          <span className="text-xs font-semibold tracking-tight">
            {isDark ? 'Midnight Wash' : 'Paper Daylight'}
          </span>
        </div>

        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider',
            isDark
              ? 'border-white/15 bg-white/5 text-zinc-300'
              : 'border-zinc-900/10 bg-zinc-900/5 text-zinc-600',
          )}
        >
          Watercolor v2
        </span>
      </div>

      {/* Copy */}
      <div className={cn(compact ? 'mt-5' : 'mt-9')}>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium opacity-65">
          <Droplets className="h-3 w-3" />
          Soft Feathered Pigment Sweep
        </div>
        <h3
          className={cn(
            'mt-1.5 font-semibold tracking-tight',
            compact ? 'text-lg leading-snug' : 'text-2xl leading-tight sm:text-3xl',
          )}
        >
          {isDark ? 'Bleed softly into light.' : 'Wash slowly into ink.'}
        </h3>
        {!compact && (
          <p className="mt-2 max-w-md text-sm opacity-70">
            Leaves feathered watercolor pigment blooms along the brush path and
            settles smoothly into the new theme with unhurried Apple-style easing.
          </p>
        )}
      </div>

      {/* Actions */}
      <div
        className={cn(
          'flex flex-wrap items-center gap-2.5',
          compact ? 'mt-5' : 'mt-8',
        )}
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          whileHover={{ y: -1 }}
          onClick={onTrigger}
          disabled={animating}
          className={cn('inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
            isDark ? 'bg-white text-zinc-950' : 'bg-zinc-950 text-white',
          )}
        >
          <Droplets className="h-3.5 w-3.5" />
          {animating
            ? 'Washing...'
            : isDark
              ? 'Wash to Light'
              : 'Wash to Dark'}
        </motion.button>

        {!compact && onFullscreenToggle && (
          <button
            type="button"
            onClick={() => onFullscreenToggle(isDark ? 'light' : 'dark')}
            className={cn('inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
              isDark
                ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                : 'border-zinc-900/15 bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900/10',
            )}
          >
            <Expand className="h-3.5 w-3.5" />
            Try full screen
          </button>
        )}
        {!compact && (
          <button
            type="button"
            onClick={onToggleStickers}
            aria-pressed={stickersOn}
            className={cn('inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
              stickersOn
                ? 'border-amber-400/60 bg-amber-400/15 text-amber-300'
                : isDark
                  ? 'border-white/15 bg-white/5 text-white/70 hover:bg-white/10'
                  : 'border-zinc-900/15 bg-zinc-900/5 text-zinc-700 hover:bg-zinc-900/10',
              stickersOn && !isDark && 'text-amber-700',
            )}
            title="Toggle cartoon star stickers trail"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Stickers
          </button>
        )}
      </div>

      {/* Sticker variant & 4-size controls */}
      {!compact && stickersOn && (
        <div
          className={cn(
            'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-[11px]',
            isDark
              ? 'border-white/10 bg-white/[0.03]'
              : 'border-zinc-900/10 bg-zinc-900/[0.02]',
          )}
        >
          <div className="flex flex-wrap items-center gap-1">
            {STICKER_VARIANT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onVariantChange(opt.id)}
                className={cn('cursor-pointer rounded-md px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                  stickerVariant === opt.id
                    ? isDark
                      ? 'bg-white text-zinc-950'
                      : 'bg-zinc-950 text-white'
                    : isDark
                      ? 'text-zinc-400 hover:bg-white/10 hover:text-white'
                      : 'text-zinc-600 hover:bg-zinc-900/10 hover:text-zinc-950',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {STICKER_SIZE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSizeChange(opt.id)}
                className={cn('cursor-pointer rounded-md px-2 py-1 font-mono font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                  stickerSize === opt.id
                    ? 'bg-amber-400 text-zinc-950'
                    : isDark
                      ? 'text-zinc-400 hover:bg-white/10 hover:text-white'
                      : 'text-zinc-600 hover:bg-zinc-900/10 hover:text-zinc-950',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * v2 Watercolor Paintbrush Theme Transition.
 * Uses dual-layer real JSX revealed through a turbulent, feathered SVG <mask>
 * with translucent watercolor bloom marks that slowly settle into the new theme.
 */
export function WatercolorPaintbrushThemeTransition({
  defaultTheme = 'dark',
  duration = 3.0,
  stickersEnabled = true,
  defaultStickerSize = 'md',
  defaultStickerVariant = 'cartoon',
  onThemeChange,
  onFullscreenToggle,
  compact = false,
  className,
}: WatercolorPaintbrushThemeTransitionProps) {
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme)
  const [animating, setAnimating] = useState(false)
  const [pendingTheme, setPendingTheme] = useState<ThemeMode>('light')
  const [stickersOn, setStickersOn] = useState(stickersEnabled)
  const [stickerSize, setStickerSize] = useState<StickerSize>(defaultStickerSize)
  const [stickerVariant, setStickerVariant] =
    useState<StickerVariant>(defaultStickerVariant)

  const containerRef = useRef<HTMLDivElement>(null)
  const maskPathRef = useRef<SVGPathElement>(null)
  const midPathRef = useRef<SVGPathElement>(null)
  const outerPathRef = useRef<SVGPathElement>(null)
  const coverRectRef = useRef<SVGRectElement>(null)
  const brushWrapRef = useRef<HTMLDivElement>(null)
  const bloomRefs = useRef<(HTMLSpanElement | null)[]>([])
  const stickerRefs = useRef<(HTMLSpanElement | null)[]>([])
  const uid = useId().replace(/:/g, '')
  const maskId = `wc-card-mask-${uid}`

  function triggerWash() {
    if (animating) return
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setPendingTheme(next)
    setAnimating(true)
  }

  useEffect(() => {
    if (!animating) return

    let rafId = 0
    let done = false
    const totalMs = Math.max(800, duration * 1000)
    const startTime = performance.now()
    let positioned = false

    const tick = (now: number) => {
      const maskPath = maskPathRef.current
      const coverRect = coverRectRef.current
      const brushWrap = brushWrapRef.current
      const container = containerRef.current

      if (!maskPath || !container) {
        rafId = requestAnimationFrame(tick)
        return
      }

      const length = maskPath.getTotalLength()

      // Lock every bloom center to the exact SVG path coordinates once
      if (!positioned) {
        positioned = true
        WATERCOLOR_BLOOM_STOPS.forEach((stop, idx) => {
          const el = bloomRefs.current[idx]
          if (!el) return
          const pt = maskPath.getPointAtLength(stop.at * length)
          el.style.left = `${(pt.x / VIEWBOX_W) * 100}%`
          el.style.top = `${(pt.y / VIEWBOX_H) * 100}%`
        })
        if (stickersOn) {
          STICKER_TRAIL_STOPS.forEach((stop, idx) => {
            const el = stickerRefs.current[idx]
            if (!el) return
            const pt = maskPath.getPointAtLength(stop.at * length)
            el.style.left = `${(pt.x / VIEWBOX_W) * 100}%`
            el.style.top = `${(pt.y / VIEWBOX_H) * 100}%`
          })
        }
      }

      const rawT = Math.min(1, (now - startTime) / totalMs)
      const eased = appleWatercolorEase(rawT)
      const drawLen = eased * length

      maskPath.style.strokeDasharray = `${length}`
      maskPath.style.strokeDashoffset = `${length - drawLen}`

      if (midPathRef.current) {
        midPathRef.current.style.strokeDasharray = `${length}`
        midPathRef.current.style.strokeDashoffset = `${length * (1 - Math.max(0, eased - 0.015))}`
      }
      if (outerPathRef.current) {
        outerPathRef.current.style.strokeDasharray = `${length}`
        outerPathRef.current.style.strokeDashoffset = `${length * (1 - Math.max(0, eased - 0.03))}`
      }

      // Drive every bloom strictly from `eased` so it spawns right under the bristles
      WATERCOLOR_BLOOM_STOPS.forEach((stop, idx) => {
        updateBloomElement(bloomRefs.current[idx], eased, stop.at)
      })
      if (stickersOn) {
        STICKER_TRAIL_STOPS.forEach((stop, idx) => {
          updateStickerElement(stickerRefs.current[idx], eased, stop, compact)
        })
      }

      // Velvety full-area fade guarantee over the final 16%
      if (coverRect) {
        const fillT = Math.max(0, (rawT - 0.84) / 0.16)
        coverRect.style.opacity = `${fillT * fillT * (3 - 2 * fillT)}`
      }

      if (brushWrap) {
        const pt = maskPath.getPointAtLength(drawLen)
        const prev = maskPath.getPointAtLength(Math.max(0, drawLen - 18))
        const rect = container.getBoundingClientRect()

        const xPx = (pt.x / VIEWBOX_W) * rect.width
        const yPx = (pt.y / VIEWBOX_H) * rect.height
        const goingLeft = pt.x - prev.x <= 0
        const baseTilt = goingLeft ? 20 : -20
        const wobble = Math.sin(rawT * Math.PI * 6) * 5
        const bobY = Math.sin(rawT * Math.PI * 8) * (compact ? 3 : 5)

        const growT = Math.min(1, rawT / 0.14)
        const scale =
          growT < 1
            ? 0.4 + 0.65 * Math.sin(growT * Math.PI * 0.5)
            : 1.05 - Math.min(0.05, (rawT - 0.14) * 0.25)

        brushWrap.style.transform = `translate3d(${xPx}px, ${yPx + bobY}px, 0) translate(-42%, -86%) scale(${scale}) rotate(${baseTilt + wobble}deg)`
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick)
      } else if (!done) {
        done = true
        setTheme(pendingTheme)
        setAnimating(false)
        onThemeChange?.(pendingTheme)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [animating, duration, compact, pendingTheme, onThemeChange, stickersOn])

  const isPaintingLight = pendingTheme === 'light'
  const brushPaintFill = isPaintingLight ? '#fafafa' : '#09090b'
  const brushPaintStroke = isPaintingLight ? '#d4d4d8' : '#27272a'

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full overflow-hidden rounded-2xl',
        compact ? '' : 'max-w-xl shadow-2xl',
        className,
      )}
    >
      {/* Base layer: current theme UI */}
      <WatercolorCardSurface
        theme={theme}
        compact={compact}
        animating={animating}
        stickersOn={stickersOn}
        stickerSize={stickerSize}
        stickerVariant={stickerVariant}
        onToggleStickers={() => setStickersOn((s) => !s)}
        onSizeChange={setStickerSize}
        onVariantChange={setStickerVariant}
        onTrigger={triggerWash}
        onFullscreenToggle={onFullscreenToggle}
      />

      {/* Revealed layer: target theme UI through feathered turbulent watercolor mask */}
      {animating && (
        <>
          <svg className="pointer-events-none fixed h-0 w-0" aria-hidden="true">
            <defs>
              <mask
                id={maskId}
                maskUnits="objectBoundingBox"
                maskContentUnits="objectBoundingBox"
              >
                <rect x="0" y="0" width="1" height="1" fill="black" />
                <g transform={`scale(${1 / VIEWBOX_W}, ${1 / VIEWBOX_H})`}>
                  <path
                    ref={outerPathRef}
                    d={ZIGZAG_STROKE_PATH}
                    fill="none"
                    stroke="white"
                    strokeOpacity="0.28"
                    strokeWidth="336"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={midPathRef}
                    d={ZIGZAG_STROKE_PATH}
                    fill="none"
                    stroke="white"
                    strokeOpacity="0.62"
                    strokeWidth="296"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    ref={maskPathRef}
                    d={ZIGZAG_STROKE_PATH}
                    fill="none"
                    stroke="white"
                    strokeWidth="258"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <rect
                  ref={coverRectRef}
                  x="0"
                  y="0"
                  width="1"
                  height="1"
                  fill="white"
                  style={{ opacity: 0 }}
                />
              </mask>
            </defs>
          </svg>

          {/* Real target theme revealed softly through the bleeding watercolor mask */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              maskImage: `url(#${maskId})`,
              WebkitMaskImage: `url(#${maskId})`,
              maskSize: '100% 100%',
              WebkitMaskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
            aria-hidden="true"
          >
            <WatercolorCardSurface
              theme={pendingTheme}
              compact={compact}
              animating={animating}
              stickersOn={stickersOn}
              stickerSize={stickerSize}
              stickerVariant={stickerVariant}
              onToggleStickers={() => setStickersOn((s) => !s)}
              onSizeChange={setStickerSize}
              onVariantChange={setStickerVariant}
              onTrigger={triggerWash}
              onFullscreenToggle={onFullscreenToggle}
            />
          </div>

          {/* Translucent watercolor pigment marks locked frame-for-frame to the brush path */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {WATERCOLOR_BLOOM_STOPS.map((bloom, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  bloomRefs.current[idx] = el
                }}
                style={{
                  left: '50%',
                  top: '50%',
                  width: `${bloom.rx * 2}%`,
                  height: `${bloom.ry * 2}%`,
                  opacity: 0,
                  transform: 'translate(-50%, -50%) scale(0.45)',
                  background: `radial-gradient(ellipse at center, ${isPaintingLight ? bloom.tintLight : bloom.tintDark} 0%, ${isPaintingLight ? bloom.tintLight : bloom.tintDark} 28%, transparent 72%)`,
                  willChange: 'transform, opacity',
                }}
                className="absolute rounded-full"
              />
            ))}
          </div>

          {/* Optional cartoon star & sticker trail synced to the brush path */}
          {stickersOn && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {STICKER_TRAIL_STOPS.map((stop, idx) => {
                const item = getStickerForSlot(stickerVariant, stop.slot)
                const sizePx =
                  stop.baseSize *
                  getStickerMultiplier(stickerSize) *
                  (compact ? 0.65 : 1)
                return (
                  <span
                    key={`${stickerVariant}-${idx}`}
                    ref={(el) => {
                      stickerRefs.current[idx] = el
                    }}
                    style={{
                      left: '50%',
                      top: '50%',
                      width: sizePx,
                      height: sizePx,
                      opacity: 0,
                      transform: 'translate(-50%, -50%) scale(0)',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute"
                  >
                    <CartoonStickerIcon
                      kind={item.kind}
                      color={item.color}
                      accent={item.accent}
                    />
                  </span>
                )
              })}
            </div>
          )}

          {/* Detailed Mickey-glove paintbrush gliding softly along the stroke tip */}
          <div
            ref={brushWrapRef}
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-20 will-change-transform',
              compact ? 'w-28 sm:w-32' : 'w-36 sm:w-44',
            )}
            style={{
              transform: 'translate3d(110%, 0%, 0) translate(-42%, -86%) rotate(20deg)',
            }}
            aria-hidden="true"
          >
            <CartoonGlovePaintbrush
              paintColor={brushPaintFill}
              strokeColor={brushPaintStroke}
              className="h-auto w-full"
            />
          </div>
        </>
      )}
    </div>
  )
}

export default WatercolorPaintbrushThemeTransition

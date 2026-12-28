import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react'
import {
  AudioLines,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface MacVolumeSliderProps {
  defaultValue?: number
  value?: number
  onChange?: (value: number) => void
  className?: string
  showTicks?: boolean
  showLabel?: boolean
  compact?: boolean
  showSettings?: boolean
}

type AccentId = 'mono' | 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose'
type SizeId = 'sm' | 'md' | 'lg'
type RadiusId = 'pill' | 'rounded' | 'soft'

const ACCENT_OPTIONS: {
  id: AccentId
  label: string
  swatch: string
  fillClass: string
}[] = [
  {
    id: 'mono',
    label: 'Mono',
    swatch: 'bg-zinc-900 dark:bg-white',
    fillClass:
      'bg-zinc-900 shadow-[0_2px_12px_rgba(0,0,0,0.2)] dark:bg-white dark:shadow-[0_0_20px_rgba(255,255,255,0.22)]',
  },
  {
    id: 'blue',
    label: 'Blue',
    swatch: 'bg-blue-500',
    fillClass: 'bg-blue-500 shadow-[0_2px_14px_rgba(59,130,246,0.4)]',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: 'bg-indigo-500',
    fillClass: 'bg-indigo-500 shadow-[0_2px_14px_rgba(99,102,241,0.4)]',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-500',
    fillClass: 'bg-emerald-500 shadow-[0_2px_14px_rgba(16,185,129,0.4)]',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-500',
    fillClass: 'bg-amber-500 shadow-[0_2px_14px_rgba(245,158,11,0.4)]',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-500',
    fillClass: 'bg-rose-500 shadow-[0_2px_14px_rgba(244,63,94,0.4)]',
  },
]

const SIZE_OPTIONS: { id: SizeId; label: string; track: string; btn: string; icon: string }[] = [
  { id: 'sm', label: 'S', track: 'h-11', btn: 'h-7 w-7', icon: 'h-3.5 w-3.5' },
  { id: 'md', label: 'M', track: 'h-14', btn: 'h-10 w-10', icon: 'h-[18px] w-[18px]' },
  { id: 'lg', label: 'L', track: 'h-16', btn: 'h-12 w-12', icon: 'h-5 w-5' },
]

const RADIUS_OPTIONS: { id: RadiusId; label: string; cls: string }[] = [
  { id: 'pill', label: 'Pill', cls: 'rounded-full' },
  { id: 'rounded', label: 'Med', cls: 'rounded-2xl' },
  { id: 'soft', label: 'Soft', cls: 'rounded-lg' },
]

const DEFAULT_TWEAKS = {
  ticks: true,
  notchCount: 16,
  label: true,
  size: 'md' as SizeId,
  width: 340,
  radius: 'pill' as RadiusId,
  elastic: true,
  accent: 'mono' as AccentId,
}

function getVolumeState(value: number): {
  label: string
  tier: 'muted' | 'quiet' | 'mid' | 'loud' | 'max'
} {
  if (value <= 0) return { label: 'Muted', tier: 'muted' }
  if (value <= 25) return { label: 'Quiet', tier: 'quiet' }
  if (value <= 65) return { label: 'Balanced', tier: 'mid' }
  if (value < 100) return { label: 'Loud', tier: 'loud' }
  return { label: 'Max', tier: 'max' }
}

/** Plays a soft, Mac-inspired procedural sine pop mapped to volume */
function playVolumeTick(ctx: AudioContext, value: number) {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  const norm = Math.max(0, Math.min(1, value / 100))
  const freq = value === 0 ? 180 : 240 + norm * 400
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.045)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(0.025 + norm * 0.045, now + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.06)
}

/** Fixed speaker body with individually animated sound wave arcs & mute cross */
function AnimatedVolumeIcon({
  volume,
  className,
}: {
  volume: number
  className?: string
}) {
  const isMuted = volume <= 0
  const showWave1 = volume > 0
  const showWave2 = volume > 36
  const showWave3 = volume > 72

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Static speaker body — never re-mounts or flickers */}
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />

      {/* Wave 1 (low) */}
      <motion.path
        d="M14.5 9.8a3.2 3.2 0 0 1 0 4.4"
        initial={false}
        animate={{
          opacity: showWave1 ? 1 : 0,
          pathLength: showWave1 ? 1 : 0,
          scale: showWave1 ? 1 : 0.72,
        }}
        transition={{ type: 'spring', stiffness: 440, damping: 30 }}
        style={{ transformOrigin: '11px 12px' }}
      />

      {/* Wave 2 (mid) */}
      <motion.path
        d="M17.2 7.5a6.8 6.8 0 0 1 0 9"
        initial={false}
        animate={{
          opacity: showWave2 ? 1 : 0,
          pathLength: showWave2 ? 1 : 0,
          scale: showWave2 ? 1 : 0.78,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        style={{ transformOrigin: '11px 12px' }}
      />

      {/* Wave 3 (high) */}
      <motion.path
        d="M19.8 5.2a10.2 10.2 0 0 1 0 13.6"
        initial={false}
        animate={{
          opacity: showWave3 ? 1 : 0,
          pathLength: showWave3 ? 1 : 0,
          scale: showWave3 ? 1 : 0.82,
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        style={{ transformOrigin: '11px 12px' }}
      />

      {/* Mute cross */}
      <motion.g
        initial={false}
        animate={{
          opacity: isMuted ? 1 : 0,
          scale: isMuted ? 1 : 0.6,
        }}
        transition={{ type: 'spring', stiffness: 460, damping: 28 }}
        style={{ transformOrigin: '18px 12px' }}
      >
        <path d="m20.5 9.5-5 5" />
        <path d="m15.5 9.5 5 5" />
      </motion.g>
    </svg>
  )
}

function MorphDigit({ char, direction }: { char: string; direction: 1 | -1 }) {
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={char}
          custom={direction}
          initial={{
            y: direction > 0 ? '65%' : '-65%',
            opacity: 0,
            filter: 'blur(3px)',
            scale: 0.86,
          }}
          animate={{
            y: '0%',
            opacity: 1,
            filter: 'blur(0px)',
            scale: 1,
          }}
          exit={{
            y: direction > 0 ? '-65%' : '65%',
            opacity: 0,
            filter: 'blur(3px)',
            scale: 0.86,
          }}
          transition={{
            type: 'spring',
            stiffness: 460,
            damping: 32,
            mass: 0.7,
          }}
          className="inline-block will-change-transform"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function MorphNumber({ value, direction }: { value: number; direction: 1 | -1 }) {
  const digits = String(Math.round(value)).split('')

  return (
    <span className="inline-flex items-baseline justify-end font-semibold tracking-tight tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        {digits.map((digit, index) => {
          const placeKey = digits.length - index
          return (
            <motion.span
              key={placeKey}
              layout
              initial={{ opacity: 0, width: 0, scale: 0.7 }}
              animate={{ opacity: 1, width: 'auto', scale: 1 }}
              exit={{ opacity: 0, width: 0, scale: 0.7 }}
              transition={{ type: 'spring', stiffness: 480, damping: 34, mass: 0.6 }}
              className="inline-flex overflow-hidden"
            >
              <MorphDigit char={digit} direction={direction} />
            </motion.span>
          )
        })}
      </AnimatePresence>
      <span className="ml-0.5 text-[0.72em] font-medium text-zinc-500 dark:text-zinc-400">
        %
      </span>
    </span>
  )
}

export function MacVolumeSlider({
  defaultValue = 62,
  value: controlledValue,
  onChange,
  className,
  showTicks = true,
  showLabel = true,
  compact = false,
  showSettings = false,
}: MacVolumeSliderProps) {
  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue)
  const volume = isControlled ? controlledValue : internalValue

  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [direction, setDirection] = useState<1 | -1>(1)

  // Collapsible right-side tweak controls (collapsed by default)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [ticksOn, setTicksOn] = useState(showTicks)
  const [notchCount, setNotchCount] = useState(DEFAULT_TWEAKS.notchCount)
  const [labelOn, setLabelOn] = useState(showLabel)
  const [sizeId, setSizeId] = useState<SizeId>(compact ? 'sm' : DEFAULT_TWEAKS.size)
  const [widthPx, setWidthPx] = useState(compact ? 300 : DEFAULT_TWEAKS.width)
  const [radiusId, setRadiusId] = useState<RadiusId>(DEFAULT_TWEAKS.radius)
  const [elasticOn, setElasticOn] = useState(DEFAULT_TWEAKS.elastic)
  const [accentId, setAccentId] = useState<AccentId>(DEFAULT_TWEAKS.accent)

  const prevNonZeroRef = useRef(defaultValue > 0 ? defaultValue : 62)
  const lastStepTickRef = useRef<number>(Math.round(volume / 6))
  const audioCtxRef = useRef<AudioContext | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const rawStretchX = useMotionValue(0)
  const stretchX = useSpring(rawStretchX, { stiffness: 420, damping: 28, mass: 0.5 })
  const stretchScaleX = useTransform(stretchX, [-24, 0, 24], [1.035, 1, 1.035])
  const stretchShiftX = useTransform(stretchX, [-24, 0, 24], [-6, 0, 6])

  const fillSpring = useSpring(volume, {
    stiffness: isDragging ? 900 : 380,
    damping: isDragging ? 52 : 34,
    mass: 0.6,
  })
  const fillWidth = useTransform(fillSpring, (v) => `${Math.max(0, Math.min(100, v))}%`)

  useEffect(() => {
    fillSpring.set(volume)
  }, [volume, fillSpring])

  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (AudioCtor) {
        audioCtxRef.current = new AudioCtor()
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume()
    }
    return audioCtxRef.current
  }, [])

  const commitVolume = useCallback(
    (nextRaw: number, triggerSound = true) => {
      const next = Math.max(0, Math.min(100, Math.round(nextRaw)))
      if (next !== volume) {
        setDirection(next > volume ? 1 : -1)
        if (next > 0) prevNonZeroRef.current = next
        if (!isControlled) setInternalValue(next)
        onChange?.(next)

        if (triggerSound && soundEnabled) {
          const stepBucket = Math.round(next / 6)
          if (stepBucket !== lastStepTickRef.current || next === 0 || next === 100) {
            lastStepTickRef.current = stepBucket
            const ctx = ensureAudioContext()
            if (ctx) playVolumeTick(ctx, next)
          }
        }
      }
    },
    [volume, isControlled, onChange, soundEnabled, ensureAudioContext],
  )

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const rawRatio = (clientX - rect.left) / rect.width

      if (elasticOn) {
        if (rawRatio < 0) {
          rawStretchX.set(Math.max(-24, rawRatio * 80))
        } else if (rawRatio > 1) {
          rawStretchX.set(Math.min(24, (rawRatio - 1) * 80))
        } else {
          rawStretchX.set(0)
        }
      } else {
        rawStretchX.set(0)
      }

      commitVolume(rawRatio * 100)
    },
    [commitVolume, rawStretchX, elasticOn],
  )

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setIsDragging(false)
    rawStretchX.set(0)
  }

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const onWheel = (e: globalThis.WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY
      if (delta === 0) return
      e.preventDefault()
      const step = Math.max(-8, Math.min(8, delta * 0.12))
      commitVolume(volume + (step > 0 ? Math.max(1, step) : Math.min(-1, step)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [volume, commitVolume])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      commitVolume(volume + step)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      commitVolume(volume - step)
    } else if (e.key === 'Home') {
      e.preventDefault()
      commitVolume(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      commitVolume(100)
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault()
      toggleMute()
    }
  }

  const toggleMute = () => {
    if (volume > 0) {
      prevNonZeroRef.current = volume
      commitVolume(0)
    } else {
      commitVolume(prevNonZeroRef.current || 62)
    }
  }

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    if (next) {
      const ctx = ensureAudioContext()
      if (ctx) playVolumeTick(ctx, volume)
    }
  }

  const resetTweaks = () => {
    setTicksOn(DEFAULT_TWEAKS.ticks)
    setNotchCount(DEFAULT_TWEAKS.notchCount)
    setLabelOn(DEFAULT_TWEAKS.label)
    setSizeId(DEFAULT_TWEAKS.size)
    setWidthPx(DEFAULT_TWEAKS.width)
    setRadiusId(DEFAULT_TWEAKS.radius)
    setElasticOn(DEFAULT_TWEAKS.elastic)
    setAccentId(DEFAULT_TWEAKS.accent)
  }

  const { label: stateLabel, tier } = getVolumeState(volume)
  const activeSize = SIZE_OPTIONS.find((s) => s.id === sizeId) ?? SIZE_OPTIONS[1]
  const activeRadius = RADIUS_OPTIONS.find((r) => r.id === radiusId) ?? RADIUS_OPTIONS[0]
  const activeAccent = ACCENT_OPTIONS.find((a) => a.id === accentId) ?? ACCENT_OPTIONS[0]
  const isMono = accentId === 'mono'

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row md:items-center',
        className,
      )}
    >
      {/* Main slider cluster */}
      <div
        style={{ maxWidth: `${widthPx}px` }}
        className={cn(
          'flex w-full flex-col items-center justify-center transition-[max-width] duration-200',
          sizeId === 'sm' ? 'gap-3' : 'gap-4',
        )}
      >
        {/* Morphing numeric readout + state label + action icons */}
        <div className="flex w-full items-end justify-between px-1">
          <div className="flex items-baseline gap-2.5">
            <span
              className={cn(
                'leading-none text-zinc-900 dark:text-white',
                sizeId === 'sm'
                  ? 'text-[34px]'
                  : sizeId === 'lg'
                    ? 'text-[46px]'
                    : 'text-[42px]',
              )}
            >
              <MorphNumber value={volume} direction={direction} />
            </span>

            {labelOn && (
              <div className="relative h-5 min-w-[68px] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={stateLabel}
                    initial={{ y: 8, opacity: 0, filter: 'blur(3px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -8, opacity: 0, filter: 'blur(3px)' }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      'inline-block text-xs font-medium tracking-tight',
                      tier === 'muted'
                        ? 'text-zinc-500 dark:text-zinc-500'
                        : tier === 'max'
                          ? 'text-zinc-900 dark:text-white'
                          : 'text-zinc-600 dark:text-zinc-400',
                    )}
                  >
                    {stateLabel}
                  </motion.span>
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label="Toggle tick sound"
              title={soundEnabled ? 'Sound on' : 'Sound off'}
              className={cn(
                'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition-colors',
                soundEnabled
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white/20 dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-white/14 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200',
              )}
            >
              <AudioLines className="h-3.5 w-3.5" strokeWidth={2} />
            </button>

            {showSettings && !settingsOpen && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-expanded={settingsOpen}
                aria-label="Open settings"
                title="Options"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        {/* Mac-style glass volume capsule */}
        <motion.div
          style={{ scaleX: stretchScaleX, x: stretchShiftX }}
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          animate={{
            scaleY: isDragging ? 1.07 : isHovered ? 1.02 : 1,
          }}
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          className={cn(
            'relative flex w-full items-center overflow-hidden transition-[border-radius,height] duration-200',
            activeSize.track,
            activeRadius.cls,
            'border border-zinc-300/90 bg-zinc-200/70 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] backdrop-blur-xl',
            'dark:border-white/14 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_14px_32px_-16px_rgba(0,0,0,0.65)]',
          )}
        >
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={volume}
            aria-valuetext={`${volume}% ${stateLabel}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className={cn(
              'relative flex h-full w-full touch-none items-center outline-none',
              isDragging ? 'cursor-grabbing' : 'cursor-pointer',
              'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900/40 dark:focus-visible:ring-white/40',
            )}
          >
            <motion.div
              style={{ width: fillWidth }}
              className={cn(
                'pointer-events-none absolute inset-y-0 left-0 transition-colors duration-200',
                activeRadius.cls,
                volume <= 0 ? 'bg-transparent' : activeAccent.fillClass,
              )}
            />

            {ticksOn && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 flex items-center justify-between"
              >
                {Array.from({ length: notchCount }, (_, i) => {
                  const pos = ((i + 0.5) / notchCount) * 100
                  const filled = volume >= pos
                  return (
                    <span
                      key={i}
                      className={cn(
                        'w-[1.5px] rounded-full transition-all duration-200',
                        isDragging || isHovered ? 'h-2.5' : 'h-1.5',
                        filled
                          ? isMono
                            ? 'bg-white/45 dark:bg-zinc-950/35'
                            : 'bg-white/50'
                          : 'bg-zinc-500/35 dark:bg-white/22',
                      )}
                    />
                  )
                })}
              </div>
            )}

            <motion.div
              aria-hidden="true"
              style={{ left: fillWidth }}
              animate={{ opacity: volume > 6 ? 1 : 0 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'pointer-events-none absolute top-1/2 -ml-2.5 h-5 w-1 -translate-y-1/2 rounded-full',
                isMono ? 'bg-white/60 dark:bg-zinc-950/45' : 'bg-white/70',
              )}
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleMute()
            }}
            aria-label={volume > 0 ? 'Mute' : 'Unmute'}
            className={cn(
              'absolute left-2 z-10 flex cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90',
              activeSize.btn,
              volume >= 14
                ? isMono
                  ? 'text-white dark:text-zinc-950'
                  : 'text-white'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white',
            )}
          >
            <AnimatedVolumeIcon volume={volume} className={activeSize.icon} />
          </button>
        </motion.div>
      </div>

      {/* Collapsible right-side options panel (only in detail view) */}
      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="mac-volume-settings"
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
            className="w-full max-w-[260px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/80 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80 dark:shadow-[0_16px_38px_-16px_rgba(0,0,0,0.7)]"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-tight text-zinc-900 dark:text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
                <span>Options</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetTweaks}
                  title="Reset"
                  aria-label="Reset options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  title="Close"
                  aria-label="Close options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-[11px]">
              {/* Accent swatches */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500 dark:text-zinc-400">Color</span>
                <div className="flex items-center gap-1.5">
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAccentId(opt.id)}
                      title={opt.label}
                      aria-label={opt.label}
                      className={cn(
                        'h-4 w-4 cursor-pointer rounded-full border transition-transform',
                        opt.swatch,
                        accentId === opt.id
                          ? 'scale-115 border-zinc-900 ring-2 ring-zinc-900/20 dark:border-white dark:ring-white/30'
                          : 'border-black/10 opacity-75 hover:opacity-100 dark:border-white/20',
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500 dark:text-zinc-400">Size</span>
                <div className="flex items-center rounded-lg border border-zinc-900/8 bg-zinc-900/[0.04] p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSizeId(opt.id)}
                      className={cn(
                        'cursor-pointer rounded-md px-2.5 py-0.5 font-medium transition-colors',
                        sizeId === opt.id
                          ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Radius */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500 dark:text-zinc-400">Shape</span>
                <div className="flex items-center rounded-lg border border-zinc-900/8 bg-zinc-900/[0.04] p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRadiusId(opt.id)}
                      className={cn(
                        'cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors',
                        radiusId === opt.id
                          ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Width */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Width</span>
                  <span className="font-mono text-[10px] text-zinc-700 dark:text-zinc-300">
                    {widthPx}px
                  </span>
                </div>
                <input
                  type="range"
                  min={220}
                  max={440}
                  step={10}
                  value={widthPx}
                  onChange={(e) => setWidthPx(Number(e.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                />
              </div>

              {/* Ticks density */}
              {ticksOn && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                    <span>Notches</span>
                    <span className="font-mono text-[10px] text-zinc-700 dark:text-zinc-300">
                      {notchCount}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={24}
                    step={2}
                    value={notchCount}
                    onChange={(e) => setNotchCount(Number(e.target.value))}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                  />
                </div>
              )}

              {/* Compact boolean pills */}
              <div className="flex items-center gap-1.5 pt-0.5">
                {[
                  { label: 'Ticks', active: ticksOn, toggle: () => setTicksOn((v) => !v) },
                  { label: 'Label', active: labelOn, toggle: () => setLabelOn((v) => !v) },
                  {
                    label: 'Elastic',
                    active: elasticOn,
                    toggle: () => setElasticOn((v) => !v),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.toggle}
                    aria-pressed={item.active}
                    className={cn(
                      'flex-1 cursor-pointer rounded-lg border py-1 text-[10px] font-medium transition-colors',
                      item.active
                        ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                        : 'border-zinc-900/10 bg-transparent text-zinc-500 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MacVolumeSlider

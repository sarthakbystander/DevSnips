import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Check,
  Clock,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  X,
} from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface DynamicIslandTimerProps {
  defaultMinutes?: number
  className?: string
  compact?: boolean
  showSettings?: boolean
}

type PresetId = '15s' | '1m' | '5m' | '25m'
type AccentId = 'amber' | 'indigo' | 'emerald' | 'rose' | 'blue'

const PRESET_OPTIONS: { id: PresetId; label: string; seconds: number }[] = [
  { id: '15s', label: '15s', seconds: 15 },
  { id: '1m', label: '1m', seconds: 60 },
  { id: '5m', label: '5m', seconds: 300 },
  { id: '25m', label: '25m', seconds: 1500 },
]

const ACCENT_OPTIONS: {
  id: AccentId
  label: string
  swatch: string
  text: string
  stroke: string
  glow: string
}[] = [
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-400',
    text: 'text-amber-400',
    stroke: '#fbbf24',
    glow: 'dark:shadow-[0_0_24px_-4px_rgba(251,191,36,0.45)]',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-400',
    text: 'text-emerald-400',
    stroke: '#34d399',
    glow: 'dark:shadow-[0_0_24px_-4px_rgba(52,211,153,0.45)]',
  },
  {
    id: 'blue',
    label: 'Blue',
    swatch: 'bg-blue-400',
    text: 'text-blue-400',
    stroke: '#60a5fa',
    glow: 'dark:shadow-[0_0_24px_-4px_rgba(96,165,250,0.45)]',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: 'bg-indigo-400',
    text: 'text-indigo-400',
    stroke: '#818cf8',
    glow: 'dark:shadow-[0_0_24px_-4px_rgba(129,140,248,0.45)]',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-400',
    text: 'text-rose-400',
    stroke: '#fb7185',
    glow: 'dark:shadow-[0_0_24px_-4px_rgba(251,113,133,0.45)]',
  },
]

const DEFAULT_TWEAKS = {
  accent: 'amber' as AccentId,
  showRing: true,
  sound: false,
  autoPulse: true,
}

function playChime(ctx: AudioContext) {
  const now = ctx.currentTime
  ;[587.33, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + i * 0.14)
    gain.gain.setValueAtTime(0.0001, now + i * 0.14)
    gain.gain.linearRampToValueAtTime(0.08, now + i * 0.14 + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.48)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + i * 0.14)
    osc.stop(now + i * 0.14 + 0.52)
  })
}

function lerpHex(fromHex: string, toHex: string, t: number): string {
  const c = Math.max(0, Math.min(1, t))
  const parse = (hex: string) => {
    const clean = hex.replace('#', '')
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  const [r1, g1, b1] = parse(fromHex)
  const [r2, g2, b2] = parse(toHex)
  const r = Math.round(r1 + (r2 - r1) * c)
  const g = Math.round(g1 + (g2 - g1) * c)
  const b = Math.round(b1 + (b2 - b1) * c)
  return `rgb(${r}, ${g}, ${b})`
}

function RollingDigit({ char, urgency = 0 }: { char: string; urgency?: number }) {
  const isUrgent = urgency > 0
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={{
            y: isUrgent ? '78%' : '65%',
            scale: isUrgent ? 1 + urgency * 0.24 : 1,
            opacity: 0,
            filter: 'blur(2px)',
          }}
          animate={{ y: '0%', scale: 1, opacity: 1, filter: 'blur(0px)' }}
          exit={{
            y: isUrgent ? '-78%' : '-65%',
            scale: isUrgent ? 0.88 : 1,
            opacity: 0,
            filter: 'blur(2px)',
          }}
          transition={
            isUrgent
              ? { type: 'spring', stiffness: 620, damping: 22, mass: 0.5 }
              : { type: 'spring', stiffness: 460, damping: 32, mass: 0.65 }
          }
          className="inline-block will-change-transform"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds))
  const m = Math.floor(clamped / 60)
  const s = clamped % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatIslandClock(seconds: number, expanded: boolean): string {
  const clamped = Math.max(0, Math.ceil(seconds))
  if (!expanded && clamped < 11) {
    return String(clamped).padStart(2, '0')
  }
  return formatClock(clamped)
}

const DIAL_LABELS = [60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]

interface ClockDialPickerProps {
  initialSeconds: number
  accentStroke: string
  accentText: string
  onCancel: () => void
  onApply: (seconds: number) => void
}

function ClockDialPicker({
  initialSeconds,
  accentStroke,
  accentText,
  onCancel,
  onApply,
}: ClockDialPickerProps) {
  const safeInit = Math.max(1, Math.min(3600, Math.round(initialSeconds)))
  const [minutes, setMinutes] = useState(Math.floor(safeInit / 60))
  const [seconds, setSeconds] = useState(safeInit % 60)
  const [activeHand, setActiveHand] = useState<'minutes' | 'seconds'>('minutes')
  const [dragging, setDragging] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const updateFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = clientX - cx
      const dy = clientY - cy
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90
      if (deg < 0) deg += 360
      const step = Math.round(deg / 6) % 60
      if (activeHand === 'minutes') {
        setMinutes(step)
      } else {
        setSeconds(step)
      }
    },
    [activeHand],
  )

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    updateFromPoint(e.clientX, e.clientY)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return
    updateFromPoint(e.clientX, e.clientY)
  }

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setDragging(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const delta = e.shiftKey ? 5 : 1
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (activeHand === 'minutes') setMinutes((m) => (m + delta) % 60)
      else setSeconds((s) => (s + delta) % 60)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (activeHand === 'minutes') setMinutes((m) => (m - delta + 60) % 60)
      else setSeconds((s) => (s - delta + 60) % 60)
    }
  }

  const totalDraft = minutes * 60 + seconds
  const minAngleDeg = (minutes % 60) * 6
  const secAngleDeg = (seconds % 60) * 6
  const minRad = ((minAngleDeg - 90) * Math.PI) / 180
  const secRad = ((secAngleDeg - 90) * Math.PI) / 180

  const minHandLen = 46
  const secHandLen = 62
  const minX = 100 + Math.cos(minRad) * minHandLen
  const minY = 100 + Math.sin(minRad) * minHandLen
  const secX = 100 + Math.cos(secRad) * secHandLen
  const secY = 100 + Math.sin(secRad) * secHandLen

  const activeX = activeHand === 'minutes' ? minX : secX
  const activeY = activeHand === 'minutes' ? minY : secY
  const activeValue = activeHand === 'minutes' ? minutes : seconds

  return (
    <motion.div
      key="clock-dial-picker"
      initial={{ opacity: 0, y: -6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="mt-1 flex w-[256px] flex-col items-center gap-3 rounded-3xl border border-zinc-300/90 bg-zinc-950 p-4 text-white shadow-[0_18px_48px_-14px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
    >
      {/* Header + hand selector */}
      <div className="flex w-full items-center justify-between">
        <div className="flex items-baseline gap-0.5 font-mono text-lg font-semibold tabular-nums">
          <button
            type="button"
            onClick={() => setActiveHand('minutes')}
            className={cn(
              'cursor-pointer rounded-md px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-white',
              activeHand === 'minutes'
                ? cn('bg-white/12', accentText)
                : 'text-zinc-400 hover:text-white',
            )}
            aria-pressed={activeHand === 'minutes'}
          >
            {String(minutes).padStart(2, '0')}
          </button>
          <span className="text-zinc-500">:</span>
          <button
            type="button"
            onClick={() => setActiveHand('seconds')}
            className={cn(
              'cursor-pointer rounded-md px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-white',
              activeHand === 'seconds'
                ? cn('bg-white/12', accentText)
                : 'text-zinc-400 hover:text-white',
            )}
            aria-pressed={activeHand === 'seconds'}
          >
            {String(seconds).padStart(2, '0')}
          </button>
        </div>

        <div className="flex rounded-full bg-white/8 p-0.5 text-[10px] font-medium">
          {(['minutes', 'seconds'] as const).map((hand) => (
            <button
              key={hand}
              type="button"
              onClick={() => setActiveHand(hand)}
              className={cn(
                'cursor-pointer rounded-full px-2 py-0.5 capitalize transition-colors',
                activeHand === hand
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white',
              )}
            >
              {hand === 'minutes' ? 'Min' : 'Sec'}
            </button>
          ))}
        </div>
      </div>

      {/* Analog hand-clock dial */}
      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        role="slider"
        tabIndex={0}
        aria-label={`Adjust ${activeHand} using the clock hand`}
        aria-valuemin={0}
        aria-valuemax={59}
        aria-valuenow={activeValue}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="h-[196px] w-[196px] cursor-grab touch-none select-none rounded-full outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-white/50"
      >
        {/* Outer dial surface */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="#111113"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1.5"
        />

        {/* 60 minute/second tick marks */}
        {Array.from({ length: 60 }, (_, i) => {
          const isMajor = i % 5 === 0
          const rad = ((i * 6 - 90) * Math.PI) / 180
          const rOuter = 86
          const rInner = isMajor ? 79 : 82.5
          return (
            <line
              key={i}
              x1={100 + Math.cos(rad) * rInner}
              y1={100 + Math.sin(rad) * rInner}
              x2={100 + Math.cos(rad) * rOuter}
              y2={100 + Math.sin(rad) * rOuter}
              stroke={isMajor ? 'rgba(255,255,255,0.48)' : 'rgba(255,255,255,0.16)'}
              strokeWidth={isMajor ? 1.8 : 1}
              strokeLinecap="round"
            />
          )
        })}

        {/* Numbered 5-unit labels */}
        {DIAL_LABELS.map((num, idx) => {
          const rad = ((idx * 30 - 90) * Math.PI) / 180
          const rText = 66
          const tx = 100 + Math.cos(rad) * rText
          const ty = 100 + Math.sin(rad) * rText
          const isActiveLabel = (num === 60 ? 0 : num) === activeValue
          return (
            <text
              key={num}
              x={tx}
              y={ty}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10"
              fontWeight={isActiveLabel ? '700' : '500'}
              fill={isActiveLabel ? accentStroke : 'rgba(255,255,255,0.62)'}
              className="pointer-events-none font-mono"
            >
              {num === 60 ? '00' : num}
            </text>
          )
        })}

        {/* Minute hand (shorter, thicker) */}
        <line
          x1="100"
          y1="100"
          x2={minX}
          y2={minY}
          stroke={activeHand === 'minutes' ? accentStroke : 'rgba(255,255,255,0.65)'}
          strokeWidth={activeHand === 'minutes' ? 4.5 : 3.5}
          strokeLinecap="round"
        />

        {/* Second hand (longer, thinner) */}
        <line
          x1="100"
          y1="100"
          x2={secX}
          y2={secY}
          stroke={activeHand === 'seconds' ? accentStroke : 'rgba(255,255,255,0.35)'}
          strokeWidth={activeHand === 'seconds' ? 2.5 : 1.75}
          strokeLinecap="round"
        />

        {/* Draggable handle knob on the active hand */}
        <circle
          cx={activeX}
          cy={activeY}
          r={dragging ? 10 : 8.5}
          fill={accentStroke}
          stroke="#09090b"
          strokeWidth="2.5"
        />

        {/* Center pivot cap */}
        <circle cx="100" cy="100" r="5" fill="#ffffff" />
        <circle cx="100" cy="100" r="2.2" fill={accentStroke} />
      </svg>

      <p className="text-[10px] text-zinc-400">
        Drag the <span className="text-zinc-200">{activeHand === 'minutes' ? 'minute' : 'second'}</span> hand or use arrow keys
      </p>

      {/* Actions */}
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 cursor-pointer rounded-full border border-white/12 bg-white/6 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/12 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={totalDraft <= 0}
          onClick={() => onApply(Math.max(1, totalDraft))}
          className={cn(
            'flex-1 cursor-pointer rounded-full py-1.5 text-[11px] font-semibold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40',
            'bg-white text-zinc-950 hover:opacity-90',
          )}
        >
          Set {formatClock(totalDraft)}
        </button>
      </div>
    </motion.div>
  )
}

export function DynamicIslandTimer({
  defaultMinutes = 1,
  className,
  compact = false,
  showSettings = false,
}: DynamicIslandTimerProps) {
  const initialTotal = Math.max(15, Math.round(defaultMinutes * 60))
  const [totalSeconds, setTotalSeconds] = useState(initialTotal)
  const [remaining, setRemaining] = useState(initialTotal)
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'done'>('idle')
  const [expanded, setExpanded] = useState(true)
  const [customOpen, setCustomOpen] = useState(false)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [accentId, setAccentId] = useState<AccentId>(DEFAULT_TWEAKS.accent)
  const [showRing, setShowRing] = useState(DEFAULT_TWEAKS.showRing)
  const [soundOn, setSoundOn] = useState(DEFAULT_TWEAKS.sound)
  const [autoPulse, setAutoPulse] = useState(DEFAULT_TWEAKS.autoPulse)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const accent = ACCENT_OPTIONS.find((a) => a.id === accentId) ?? ACCENT_OPTIONS[0]

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined') return null
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (Ctor) audioCtxRef.current = new Ctor()
    }
    if (audioCtxRef.current?.state === 'suspended') void audioCtxRef.current.resume()
    return audioCtxRef.current
  }, [])

  useEffect(() => {
    if (status !== 'running') return
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setStatus('done')
          setExpanded(true)
          if (soundOn) {
            const ctx = ensureAudio()
            if (ctx) playChime(ctx)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [status, soundOn, ensureAudio])

  const progress = totalSeconds > 0 ? remaining / totalSeconds : 0
  const clockChars = formatIslandClock(remaining, expanded).split('')
  const ringRadius = 11
  const circumference = 2 * Math.PI * ringRadius

  const isDone = status === 'done'
  const isFinalCountdown =
    (status === 'running' || status === 'paused') && remaining > 0 && remaining <= 10
  // Smoothly ramps 0 -> 1 between 10s and 5s, holding full urgent red from 5s down to 1s
  const urgency = isFinalCountdown ? Math.min(1, Math.max(0.15, (10 - remaining) / 5)) : 0
  const doneGreen = '#7CFF6B'
  const activeColor = isDone
    ? doneGreen
    : isFinalCountdown
      ? lerpHex(accent.stroke, '#FF2B2B', urgency)
      : accent.stroke
  const digitUrgency = status === 'running' && isFinalCountdown ? urgency : 0

  const selectPreset = (seconds: number) => {
    setTotalSeconds(seconds)
    setRemaining(seconds)
    setStatus('idle')
    setCustomOpen(false)
  }

  const applyCustomSeconds = (seconds: number) => {
    setTotalSeconds(seconds)
    setRemaining(seconds)
    setStatus('idle')
    setCustomOpen(false)
    setExpanded(true)
  }

  const isPresetMatch = PRESET_OPTIONS.some((p) => p.seconds === totalSeconds)

  const handleToggleRun = () => {
    if (status === 'done') {
      setRemaining(totalSeconds)
      setStatus('running')
      return
    }
    if (status === 'running') {
      setStatus('paused')
    } else {
      setStatus('running')
      setExpanded(true)
    }
  }

  const handleReset = () => {
    setRemaining(totalSeconds)
    setStatus('idle')
  }

  const resetTweaks = () => {
    setAccentId(DEFAULT_TWEAKS.accent)
    setShowRing(DEFAULT_TWEAKS.showRing)
    setSoundOn(DEFAULT_TWEAKS.sound)
    setAutoPulse(DEFAULT_TWEAKS.autoPulse)
  }

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex flex-col items-center gap-3">
        {/* Island Capsule */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
          animate={
            isDone && autoPulse
              ? { scale: [1, 1.035, 1] }
              : { scale: 1 }
          }
          className={cn(
            'relative flex items-center overflow-hidden rounded-full bg-zinc-950 text-white shadow-[0_10px_26px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/10 dark:shadow-[0_18px_44px_-14px_rgba(0,0,0,0.6)] dark:ring-white/10',
            expanded ? (compact ? 'h-14 gap-3 px-4' : 'h-16 gap-4 px-5') : 'h-10 gap-2.5 px-3.5',
          )}
        >
          {/* Left status ring / icon */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse timer' : 'Expand timer'}
            className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {showRing ? (
              <svg viewBox="0 0 28 28" className="h-7 w-7 -rotate-90">
                <circle
                  cx="14"
                  cy="14"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="2.5"
                />
                <motion.circle
                  cx="14"
                  cy="14"
                  r={ringRadius}
                  fill="none"
                  stroke={activeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animate={{
                    strokeDashoffset: circumference * (1 - progress),
                    stroke: activeColor,
                  }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              </svg>
            ) : (
              <Timer className="h-4 w-4 transition-colors duration-300" style={{ color: activeColor }} />
            )}

            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {isDone ? (
                <Check className="h-3.5 w-3.5" style={{ color: doneGreen }} strokeWidth={3} />
              ) : showRing ? (
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor:
                      status === 'running' ? activeColor : 'rgba(255,255,255,0.4)',
                  }}
                />
              ) : null}
            </span>
          </button>

          {/* Rolling Clock Digits */}
          <div className="flex flex-col">
            {expanded && (
              <span
                className="text-[10px] font-medium tracking-wider uppercase transition-colors duration-300"
                style={{ color: isDone ? doneGreen : isFinalCountdown ? activeColor : '#a1a1aa' }}
              >
                {status === 'running'
                  ? 'Running'
                  : status === 'paused'
                    ? 'Paused'
                    : isDone
                      ? 'Done'
                      : 'Timer'}
              </span>
            )}
            <motion.div
              key={digitUrgency > 0 ? `tick-${remaining}` : 'digits'}
              initial={
                digitUrgency > 0
                  ? { scale: 1 + digitUrgency * 0.12, x: remaining <= 5 ? (remaining % 2 === 0 ? -1.5 : 1.5) : 0 }
                  : false
              }
              animate={{ scale: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 520, damping: 20, mass: 0.5 }}
              className={cn(
                'flex items-center font-mono font-semibold tracking-tight leading-none transition-colors duration-300',
                expanded ? (compact ? 'text-xl' : 'text-2xl') : 'text-sm',
              )}
              style={{ color: activeColor }}
            >
              {clockChars.map((ch, i) =>
                ch === ':' ? (
                  <span key={`sep-${i}`} className="mx-0.5 opacity-60">
                    :
                  </span>
                ) : (
                  <RollingDigit key={`d-${i}`} char={ch} urgency={digitUrgency} />
                ),
              )}
            </motion.div>
          </div>

          {/* Controls when expanded */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="island-actions"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-1.5 overflow-hidden pl-1"
              >
                <button
                  type="button"
                  onClick={handleToggleRun}
                  aria-label={status === 'running' ? 'Pause' : 'Start'}
                  className={cn(
                    'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-transform hover:bg-white/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                  )}
                >
                  {status === 'running' ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset timer"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/8 text-zinc-300 transition-transform hover:bg-white/16 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Quick presets + custom clock + options toggle */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {PRESET_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p.seconds)}
              className={cn(
                'cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
                totalSeconds === p.seconds
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-white/14 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white',
              )}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            aria-expanded={customOpen}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
              customOpen || !isPresetMatch
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                : 'border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 dark:border-white/14 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white',
            )}
          >
            <Clock className="h-3 w-3" />
            <span>Custom</span>
          </button>
          {showSettings && !settingsOpen && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-expanded={settingsOpen}
              aria-label="Open options"
              title="Options"
              className="ml-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {customOpen && (
            <ClockDialPicker
              initialSeconds={totalSeconds}
              accentStroke={accent.stroke}
              accentText={accent.text}
              onCancel={() => setCustomOpen(false)}
              onApply={applyCustomSeconds}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Collapsible right-side options panel */}
      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="island-timer-settings"
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-[240px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/80 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
                <span>Options</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetTweaks}
                  aria-label="Reset options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500 dark:text-zinc-400">Color</span>
                <div className="flex items-center gap-1.5">
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAccentId(opt.id)}
                      aria-label={opt.label}
                      className={cn(
                        'h-4 w-4 cursor-pointer rounded-full border transition-transform',
                        opt.swatch,
                        accentId === opt.id
                          ? 'scale-115 border-zinc-900 ring-2 ring-zinc-900/20 dark:border-white dark:ring-white/30'
                          : 'border-black/10 opacity-75 hover:opacity-100',
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-0.5">
                {[
                  { label: 'Ring', active: showRing, toggle: () => setShowRing((v) => !v) },
                  { label: 'Pulse', active: autoPulse, toggle: () => setAutoPulse((v) => !v) },
                  { label: 'Chime', active: soundOn, toggle: () => setSoundOn((v) => !v) },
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
                        : 'border-zinc-900/10 text-zinc-500 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white',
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

export default DynamicIslandTimer

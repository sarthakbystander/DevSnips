import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Activity,
  Check,
  Plus,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type PixelProgressMode = 'auto' | 'burst' | 'scrub'
export type PixelProgressSize = 'sm' | 'md' | 'lg'
export type PixelProgressPaletteId = 'blue' | 'violet' | 'emerald' | 'amber' | 'rose' | 'mono'

export interface PixelProgressStage {
  id: string
  /** Percentage threshold (0–100) where this label becomes active. */
  at: number
  text: string
}

const DEFAULT_STAGES: PixelProgressStage[] = [
  { id: 's-0', at: 0, text: 'Preparing' },
  { id: 's-30', at: 30, text: 'Uploading' },
  { id: 's-68', at: 68, text: 'Optimizing' },
  { id: 's-92', at: 92, text: 'Finalizing' },
  { id: 's-100', at: 100, text: 'Complete' },
]

const APPLE_EASE = [0.32, 0.72, 0, 1] as const
const FONT_STACK = "font-['Geist',-apple-system,BlinkMacSystemFont,'SF_Pro_Text','Inter',sans-serif]"

export interface PixelFluidProgressBarProps {
  /** Controlled progress value (0–100). Overrides internal playback modes. */
  value?: number
  /** Fallback label when no stages match. */
  label?: string
  /** Optional label override shown once progress reaches 100%. */
  doneLabel?: string
  /** Level-based texts shown as progress crosses each threshold (%). */
  stages?: PixelProgressStage[]
  /** Uncontrolled animation mode. */
  mode?: PixelProgressMode
  /** Visual height preset. */
  size?: PixelProgressSize
  /** Color theme matching the glossy pixel fluid aesthetic. */
  palette?: PixelProgressPaletteId
  /** Fill duration in ms for auto/burst modes. */
  durationMs?: number
  /** Pixel square size in CSS pixels. */
  pixelSize?: number
  /** Wave slosh intensity multiplier (0–2). */
  slosh?: number
  /** Show the label row above the bar. */
  showLabel?: boolean
  /** Show live percentage readout above the bar. */
  showPercent?: boolean
  /** Show interactive options drawer button. */
  showSettings?: boolean
  /** Compact sizing for cards. */
  compact?: boolean
  onComplete?: () => void
  className?: string
}

interface PaletteSpec {
  id: PixelProgressPaletteId
  label: string
  swatch: string
  trackTop: [number, number, number]
  trackBot: [number, number, number]
  trackPixel: [number, number, number]
  fluidDeep: [number, number, number]
  fluidMid: [number, number, number]
  fluidBright: [number, number, number]
  foam: [number, number, number]
  doneBot: [number, number, number]
  border: string
  innerShadow: string
  glow: string
  accentText: string
}

const PALETTES: PaletteSpec[] = [
  {
    id: 'blue',
    label: 'Blue',
    swatch: 'bg-blue-600',
    trackTop: [10, 22, 58],
    trackBot: [7, 15, 42],
    trackPixel: [62, 118, 240],
    fluidDeep: [26, 78, 224],
    fluidMid: [42, 110, 250],
    fluidBright: [92, 168, 255],
    foam: [188, 228, 255],
    doneBot: [21, 66, 206],
    border: 'rgba(110, 162, 255, 0.36)',
    innerShadow: 'rgba(6, 20, 74, 0.56)',
    glow: '0 10px 28px -10px rgba(37, 99, 235, 0.58), 0 2px 8px -2px rgba(0, 0, 0, 0.25)',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'violet',
    label: 'Violet',
    swatch: 'bg-violet-600',
    trackTop: [24, 12, 52],
    trackBot: [15, 8, 36],
    trackPixel: [142, 96, 248],
    fluidDeep: [96, 38, 222],
    fluidMid: [134, 78, 252],
    fluidBright: [182, 138, 255],
    foam: [224, 204, 255],
    doneBot: [84, 34, 198],
    border: 'rgba(176, 145, 255, 0.36)',
    innerShadow: 'rgba(32, 12, 82, 0.56)',
    glow: '0 10px 28px -10px rgba(124, 58, 237, 0.56), 0 2px 8px -2px rgba(0, 0, 0, 0.25)',
    accentText: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-500',
    trackTop: [6, 36, 28],
    trackBot: [4, 22, 18],
    trackPixel: [30, 184, 134],
    fluidDeep: [10, 132, 92],
    fluidMid: [22, 182, 128],
    fluidBright: [82, 224, 174],
    foam: [184, 248, 222],
    doneBot: [6, 114, 78],
    border: 'rgba(84, 220, 172, 0.36)',
    innerShadow: 'rgba(4, 52, 36, 0.56)',
    glow: '0 10px 28px -10px rgba(16, 185, 129, 0.52), 0 2px 8px -2px rgba(0, 0, 0, 0.25)',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-500',
    trackTop: [46, 24, 6],
    trackBot: [28, 14, 4],
    trackPixel: [238, 154, 30],
    fluidDeep: [196, 98, 8],
    fluidMid: [242, 152, 24],
    fluidBright: [255, 198, 82],
    foam: [255, 232, 176],
    doneBot: [182, 88, 6],
    border: 'rgba(252, 200, 104, 0.38)',
    innerShadow: 'rgba(82, 34, 4, 0.56)',
    glow: '0 10px 28px -10px rgba(245, 158, 11, 0.52), 0 2px 8px -2px rgba(0, 0, 0, 0.25)',
    accentText: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-500',
    trackTop: [48, 10, 22],
    trackBot: [30, 6, 14],
    trackPixel: [238, 76, 114],
    fluidDeep: [188, 26, 64],
    fluidMid: [238, 66, 104],
    fluidBright: [255, 128, 158],
    foam: [255, 204, 218],
    doneBot: [174, 20, 56],
    border: 'rgba(252, 146, 172, 0.36)',
    innerShadow: 'rgba(82, 8, 28, 0.56)',
    glow: '0 10px 28px -10px rgba(244, 63, 94, 0.54), 0 2px 8px -2px rgba(0, 0, 0, 0.25)',
    accentText: 'text-rose-600 dark:text-rose-400',
  },
  {
    id: 'mono',
    label: 'Mono',
    swatch: 'bg-zinc-600',
    trackTop: [16, 16, 20],
    trackBot: [10, 10, 14],
    trackPixel: [126, 126, 138],
    fluidDeep: [54, 54, 64],
    fluidMid: [96, 96, 108],
    fluidBright: [164, 164, 178],
    foam: [226, 226, 236],
    doneBot: [34, 34, 42],
    border: 'rgba(255, 255, 255, 0.22)',
    innerShadow: 'rgba(0, 0, 0, 0.58)',
    glow: '0 10px 28px -10px rgba(0, 0, 0, 0.5), 0 2px 8px -2px rgba(0, 0, 0, 0.28)',
    accentText: 'text-zinc-900 dark:text-white',
  },
]

const SIZE_SPECS: Record<PixelProgressSize, { heightClass: string; defaultPx: number }> = {
  sm: { heightClass: 'h-4', defaultPx: 3.5 },
  md: { heightClass: 'h-7', defaultPx: 4.5 },
  lg: { heightClass: 'h-10', defaultPx: 5.5 },
}

interface Droplet {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  sizeBoost: number
}

interface GridData {
  cols: number
  rows: number
  cellSize: number
  gap: number
  pitch: number
  offsetX: number
  offsetY: number
  phase: Float32Array
  speed: Float32Array
  bias: Float32Array
  twinkle: Float32Array
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const k = clamp01(t)
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ]
}

function hash2d(c: number, r: number): number {
  const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function buildGrid(width: number, height: number, cellSize: number): GridData {
  const gap = Math.max(0.75, cellSize * 0.18)
  const pitch = cellSize + gap
  const cols = Math.max(1, Math.ceil(width / pitch) + 1)
  const rows = Math.max(1, Math.ceil(height / pitch) + 1)
  const total = cols * rows
  const phase = new Float32Array(total)
  const speed = new Float32Array(total)
  const bias = new Float32Array(total)
  const twinkle = new Float32Array(total)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      const h1 = hash2d(c, r)
      const h2 = hash2d(c + 37.3, r + 19.7)
      const h3 = hash2d(c * 1.7 + 9.1, r * 2.3 + 4.9)
      phase[i] = h1 * Math.PI * 2
      speed[i] = 0.75 + h2 * 1.6
      bias[i] = h3
      twinkle[i] = hash2d(c * 3.1 + 5.7, r * 1.9 + 11.3)
    }
  }

  const gridW = cols * pitch - gap
  const gridH = rows * pitch - gap
  const offsetX = (width - gridW) * 0.5
  const offsetY = (height - gridH) * 0.5

  return { cols, rows, cellSize, gap, pitch, offsetX, offsetY, phase, speed, bias, twinkle }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

function playCompleteChime() {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    const ac = new AudioCtor()
    const now = ac.currentTime
    ;[587.33, 880].forEach((freq, idx) => {
      const osc = ac.createOscillator()
      const g = ac.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.08)
      g.gain.setValueAtTime(0.0001, now + idx * 0.08)
      g.gain.linearRampToValueAtTime(0.055, now + idx * 0.08 + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.3)
      osc.connect(g)
      g.connect(ac.destination)
      osc.start(now + idx * 0.08)
      osc.stop(now + idx * 0.08 + 0.34)
    })
    window.setTimeout(() => void ac.close().catch(() => {}), 550)
  } catch {
    // Ignore audio errors
  }
}

function resolveStageText(
  stages: PixelProgressStage[],
  pct: number,
  fallbackLabel: string,
  doneOverride?: string,
): string {
  if (pct >= 100 && doneOverride) return doneOverride
  let best: PixelProgressStage | null = null
  for (let i = 0; i < stages.length; i++) {
    const st = stages[i]
    if (st.at <= pct && (!best || st.at >= best.at)) {
      best = st
    }
  }
  return best?.text.trim() || fallbackLabel
}

function suggestNextThreshold(stages: PixelProgressStage[]): number {
  const sorted = [...stages].map((s) => s.at).sort((a, b) => a - b)
  if (sorted.length === 0) return 50
  let bestGap = -1
  let bestMid = 50
  // Check interior gaps first
  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1] - sorted[i]
    if (gap > bestGap) {
      bestGap = gap
      bestMid = Math.round((sorted[i] + sorted[i + 1]) / 2)
    }
  }
  // Check leading gap (0 to first)
  if (sorted[0] > bestGap) {
    bestGap = sorted[0]
    bestMid = Math.round(sorted[0] / 2)
  }
  // Check trailing gap (last to 100)
  if (100 - sorted[sorted.length - 1] > bestGap) {
    bestGap = 100 - sorted[sorted.length - 1]
    bestMid = Math.round((sorted[sorted.length - 1] + 100) / 2)
  }
  return Math.max(0, Math.min(100, bestMid))
}

export function PixelFluidProgressBar({
  value: controlledValue,
  label = 'Deploying',
  doneLabel,
  stages: initialStages,
  mode: initialMode = 'auto',
  size: initialSize = 'lg',
  palette: initialPalette = 'blue',
  durationMs: initialDurationMs = 4400,
  pixelSize: initialPixelSize = 5,
  slosh: initialSlosh = 0.75,
  showLabel: initialShowLabel = true,
  showPercent: initialShowPercent = true,
  showSettings = false,
  compact = false,
  onComplete,
  className,
}: PixelFluidProgressBarProps) {
  const isControlled = controlledValue !== undefined

  const [mode, setMode] = useState<PixelProgressMode>(initialMode)
  const [size, setSize] = useState<PixelProgressSize>(compact ? 'md' : initialSize)
  const [paletteId, setPaletteId] = useState<PixelProgressPaletteId>(initialPalette)
  const [durationMs, setDurationMs] = useState(initialDurationMs)
  const [pixelSize, setPixelSize] = useState(initialPixelSize)
  const [slosh, setSlosh] = useState(initialSlosh)
  const [showLabel, setShowLabel] = useState(initialShowLabel)
  const [showPercent, setShowPercent] = useState(initialShowPercent)
  const [soundOn, setSoundOn] = useState(false)
  const [scrubPct, setScrubPct] = useState(62)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [stages, setStages] = useState<PixelProgressStage[]>(
    () => initialStages ?? DEFAULT_STAGES,
  )
  const nextStageSeqRef = useRef(1)

  const [animPct, setAnimPct] = useState(0)
  const [animComplete, setAnimComplete] = useState(false)
  const [dragging, setDragging] = useState(false)

  const pctText = isControlled
    ? Math.round(clamp01(controlledValue / 100) * 100)
    : mode === 'scrub'
      ? scrubPct
      : animPct
  const isComplete = isControlled
    ? controlledValue >= 100
    : mode === 'scrub'
      ? scrubPct >= 100
      : animComplete

  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onCompleteRef = useRef(onComplete)
  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const stateRef = useRef({
    targetProgress: isControlled ? clamp01(controlledValue / 100) : initialMode === 'scrub' ? 0.62 : 0,
    displayProgress: isControlled ? clamp01(controlledValue / 100) : initialMode === 'scrub' ? 0.62 : 0,
    velocity: 0,
    sloshEnergy: 0,
    sheenProgress: -1,
    completionFlash: 0,
    doneHoldUntil: 0,
    pauseUntil: 0,
    burstStepIdx: 0,
    nextBurstAt: 0,
    wasComplete: isControlled ? controlledValue >= 100 : false,
    lastPctSent: -1,
    mode: initialMode,
    durationMs: initialDurationMs,
    pixelSize: initialPixelSize,
    slosh: initialSlosh,
    soundOn: false,
    palette,
    isControlled,
    hovered: false,
    hoverMix: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    width: 340,
    height: 40,
  })

  useEffect(() => {
    const s = stateRef.current
    s.mode = mode
    s.durationMs = durationMs
    s.pixelSize = pixelSize
    s.slosh = slosh
    s.soundOn = soundOn
    s.palette = palette
    s.isControlled = isControlled
  }, [mode, durationMs, pixelSize, slosh, soundOn, palette, isControlled])

  useEffect(() => {
    const s = stateRef.current
    if (isControlled && controlledValue !== undefined) {
      const next = clamp01(controlledValue / 100)
      s.targetProgress = next
      if (next >= 1 && !s.wasComplete) {
        s.wasComplete = true
        s.sheenProgress = 0
        s.completionFlash = 1
        onCompleteRef.current?.()
      } else if (next < 0.99 && s.wasComplete) {
        s.wasComplete = false
      }
      s.lastPctSent = Math.round(controlledValue)
    } else if (mode === 'scrub') {
      const next = clamp01(scrubPct / 100)
      s.targetProgress = next
      if (next >= 1 && !s.wasComplete) {
        s.wasComplete = true
        s.sheenProgress = 0
        s.completionFlash = 1
      } else if (next < 0.99 && s.wasComplete) {
        s.wasComplete = false
      }
      s.lastPctSent = scrubPct
    } else {
      // Restart cleanly when switching to auto or burst
      s.targetProgress = 0
      s.displayProgress = 0
      s.wasComplete = false
      s.doneHoldUntil = 0
      s.pauseUntil = 0
      s.burstStepIdx = 0
      s.nextBurstAt = 0
      s.sheenProgress = -1
      s.lastPctSent = -1
    }
  }, [controlledValue, isControlled, mode, scrubPct])

  const setProgressFromPointer = useCallback(
    (clientX: number) => {
      if (isControlled) return
      const el = trackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const ratio = clamp01((clientX - rect.left) / Math.max(1, rect.width))
      const pct = Math.round(ratio * 100)
      if (mode !== 'scrub') setMode('scrub')
      setScrubPct(pct)
      stateRef.current.targetProgress = ratio
      stateRef.current.sloshEnergy = Math.min(1.1, stateRef.current.sloshEnergy + 0.16)
    },
    [isControlled, mode],
  )

  const handleAddStage = () => {
    const at = suggestNextThreshold(stages)
    const id = `custom-${nextStageSeqRef.current++}`
    setStages((prev) =>
      [...prev, { id, at, text: `Step ${at}%` }].sort((a, b) => a.at - b.at),
    )
  }

  const handleUpdateStage = (id: string, patch: Partial<Pick<PixelProgressStage, 'at' | 'text'>>) => {
    setStages((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    )
  }

  const handleRemoveStage = (id: string) => {
    setStages((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)))
  }

  const handleSortStages = () => {
    setStages((prev) => [...prev].sort((a, b) => a.at - b.at))
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const track = trackRef.current
    if (!canvas || !track) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const BURST_STOPS = [0.16, 0.34, 0.48, 0.72, 0.89, 1.0]

    let grid = buildGrid(340, 40, stateRef.current.pixelSize)
    let lastCellSize = stateRef.current.pixelSize
    const waveCols = new Float32Array(128)

    const dropletPool: Droplet[] = Array.from({ length: 40 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.4,
      sizeBoost: 0,
    }))
    let spawnAccumulator = 0

    const resize = () => {
      const rect = track.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stateRef.current.width = w
      stateRef.current.height = h
      grid = buildGrid(w, h, stateRef.current.pixelSize)
      lastCellSize = stateRef.current.pixelSize
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(track)

    const spawnDroplet = (originX: number, rows: number, vel: number) => {
      for (let i = 0; i < dropletPool.length; i++) {
        const d = dropletPool[i]
        if (!d.active) {
          d.active = true
          d.x = originX + Math.random() * 0.45
          d.y = Math.max(0.2, Math.min(rows - 1.2, Math.random() * rows))
          d.vx = 2.0 + Math.random() * 3.8 + Math.max(0, vel) * 11
          d.vy = (Math.random() - 0.5) * 1.9
          d.life = 0
          d.maxLife = 0.28 + Math.random() * 0.32
          d.sizeBoost = Math.random() > 0.72 ? 0.08 : -0.16
          return
        }
      }
    }

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      elapsed += reducedMotion ? dt * 0.15 : dt

      const s = stateRef.current
      const w = s.width
      const h = s.height

      if (Math.abs(s.pixelSize - lastCellSize) > 0.01) {
        grid = buildGrid(w, h, s.pixelSize)
        lastCellSize = s.pixelSize
      }

      // Advance uncontrolled playback modes
      if (!s.isControlled) {
        if (s.mode === 'auto') {
          if (s.wasComplete) {
            if (now >= s.doneHoldUntil) {
              s.wasComplete = false
              s.targetProgress = 0
              s.displayProgress = 0
              s.pauseUntil = now + 260
              s.sheenProgress = -1
              s.sloshEnergy = 0.45
              setAnimComplete(false)
              setAnimPct(0)
              s.lastPctSent = 0
            }
          } else if (now >= s.pauseUntil) {
            // Calm Apple-like steady progression with gentle deceleration near 100%
            const remaining = Math.max(0.08, 1 - s.targetProgress)
            const easeFactor = s.targetProgress > 0.8 ? 0.58 + remaining * 1.9 : 1.0
            const pace = (1000 / Math.max(900, s.durationMs)) * easeFactor
            s.targetProgress = clamp01(s.targetProgress + dt * pace)
            if (s.targetProgress >= 1) {
              s.wasComplete = true
              s.sheenProgress = 0
              s.completionFlash = 0.75
              s.doneHoldUntil = now + 1500
              setAnimComplete(true)
              setAnimPct(100)
              s.lastPctSent = 100
              if (s.soundOn) playCompleteChime()
              onCompleteRef.current?.()
            }
          }
        } else if (s.mode === 'burst') {
          if (s.wasComplete) {
            if (now >= s.doneHoldUntil) {
              s.wasComplete = false
              s.targetProgress = 0
              s.displayProgress = 0
              s.burstStepIdx = 0
              s.nextBurstAt = now + 360
              s.sheenProgress = -1
              setAnimComplete(false)
              setAnimPct(0)
              s.lastPctSent = 0
            }
          } else if (now >= s.nextBurstAt) {
            const stop = BURST_STOPS[s.burstStepIdx] ?? 1
            s.targetProgress = stop
            s.sloshEnergy = Math.min(1.0, s.sloshEnergy + 0.34)
            const pauseFactor = Math.max(460, s.durationMs / BURST_STOPS.length)
            if (s.burstStepIdx >= BURST_STOPS.length - 1) {
              s.nextBurstAt = now + 99999
            } else {
              s.burstStepIdx += 1
              s.nextBurstAt = now + pauseFactor * (0.85 + (s.burstStepIdx % 2) * 0.3)
            }
          }
          if (!s.wasComplete && s.targetProgress >= 1 && s.displayProgress >= 0.992) {
            s.wasComplete = true
            s.displayProgress = 1
            s.sheenProgress = 0
            s.completionFlash = 0.75
            s.doneHoldUntil = now + 1500
            setAnimComplete(true)
            setAnimPct(100)
            s.lastPctSent = 100
            if (s.soundOn) playCompleteChime()
            onCompleteRef.current?.()
          }
        }
      }

      // Critically-damped, silky Apple-like fluid pursuit (zero overshoot / jitter)
      const prevDisplay = s.displayProgress
      const followRate = s.mode === 'burst' ? 4.4 : s.mode === 'scrub' ? 7.2 : 6.4
      if (reducedMotion) {
        s.displayProgress = s.targetProgress
      } else {
        s.displayProgress += (s.targetProgress - s.displayProgress) * (1 - Math.exp(-dt * followRate))
      }
      if (Math.abs(s.targetProgress - s.displayProgress) < 0.0005) {
        s.displayProgress = s.targetProgress
      }

      const rawVel = (s.displayProgress - prevDisplay) / dt
      s.velocity = lerp(s.velocity, rawVel, 1 - Math.exp(-dt * 7.5))
      const velEnergy = Math.min(0.95, Math.abs(s.velocity) * 0.95)
      s.sloshEnergy = Math.max(velEnergy, s.sloshEnergy * Math.exp(-dt * 3.8))
      s.hoverMix = lerp(s.hoverMix, s.hovered ? 1 : 0, 1 - Math.exp(-dt * 7))

      if (s.sheenProgress >= 0) {
        s.sheenProgress += dt * 1.15
        if (s.sheenProgress > 1.2) s.sheenProgress = -1
      }
      s.completionFlash = Math.max(0, s.completionFlash - dt * 1.8)

      const nextPct = Math.round(clamp01(s.displayProgress) * 100)
      if (nextPct !== s.lastPctSent && !s.wasComplete && !s.isControlled && s.mode !== 'scrub') {
        s.lastPctSent = nextPct
        setAnimPct(nextPct)
      }

      // ---- RENDER ----
      const pal = s.palette
      const { cols, rows, cellSize, pitch, offsetX, offsetY, phase, speed, bias, twinkle } = grid
      const p = clamp01(s.displayProgress)
      const shimmerSpeed = 1 + s.hoverMix * 0.65

      // 1. Recessed glossy track background
      const trackGrad = ctx.createLinearGradient(0, 0, 0, h)
      trackGrad.addColorStop(0, `rgb(${pal.trackTop[0]},${pal.trackTop[1]},${pal.trackTop[2]})`)
      trackGrad.addColorStop(1, `rgb(${pal.trackBot[0]},${pal.trackBot[1]},${pal.trackBot[2]})`)
      ctx.fillStyle = trackGrad
      ctx.fillRect(0, 0, w, h)

      // 2. Calm, viscous Apple-style liquid wavefront
      const activeFluid = p > 0.002 && p < 0.999
      const env = activeFluid ? Math.sin(p * Math.PI) : 0
      const baseWaveAmp = reducedMotion
        ? 0
        : (0.28 + s.sloshEnergy * 0.95) * (0.35 + env * 0.72) * s.slosh
      const frontColBase = lerp(-0.9, cols + 0.6, p)
      const tiltStrength = reducedMotion
        ? 0
        : Math.max(-0.85, Math.min(0.85, s.velocity * 0.75)) * env * s.slosh

      for (let r = 0; r < rows; r++) {
        const ny = rows > 1 ? r / (rows - 1) : 0.5
        const centerBow = (1 - Math.abs(ny * 2 - 1) ** 1.8) * (tiltStrength * 1.35 + 0.24 * env)
        const w1 = Math.sin(ny * Math.PI * 1.9 + elapsed * (2.6 + s.sloshEnergy * 0.9)) * baseWaveAmp
        const w2 =
          Math.sin(ny * Math.PI * 3.8 - elapsed * (4.0 + s.sloshEnergy * 0.7) + 1.0) *
          (baseWaveAmp * 0.34)
        waveCols[r] = frontColBase + centerBow + w1 + w2
      }

      // 3. Gentle drifting pixel droplets
      if (!reducedMotion && activeFluid && Math.abs(s.velocity) > 0.025) {
        spawnAccumulator += dt * (2.5 + Math.min(12, Math.abs(s.velocity) * 14)) * s.slosh
        while (spawnAccumulator >= 1) {
          spawnAccumulator -= 1
          spawnDroplet(frontColBase + 0.15, rows, s.velocity)
        }
      }

      for (let i = 0; i < dropletPool.length; i++) {
        const d = dropletPool[i]
        if (!d.active) continue
        d.life += dt
        d.x += d.vx * dt
        d.y += d.vy * dt
        d.vx *= Math.exp(-dt * 2.5)
        d.vy *= Math.exp(-dt * 3.0)
        const rIdx = Math.max(0, Math.min(rows - 1, Math.round(d.y)))
        if (d.life >= d.maxLife || d.x > cols + 1 || d.x < waveCols[rIdx] - 0.4) {
          d.active = false
        }
      }

      // 4. Continuous lush liquid backing clipped to wavefront
      if (p > 0.002) {
        ctx.save()
        if (p >= 0.999) {
          ctx.beginPath()
          ctx.rect(0, 0, w, h)
        } else {
          ctx.beginPath()
          ctx.moveTo(0, 0)
          for (let r = 0; r < rows; r++) {
            const py = offsetY + (r + 0.5) * pitch
            const px = offsetX + (waveCols[r] + 0.35) * pitch
            if (r === 0) ctx.lineTo(px, 0)
            ctx.lineTo(px, py)
            if (r === rows - 1) ctx.lineTo(px, h)
          }
          ctx.lineTo(0, h)
          ctx.closePath()
        }
        const fluidBack = ctx.createLinearGradient(0, 0, 0, h)
        fluidBack.addColorStop(0, `rgba(${pal.fluidMid[0]},${pal.fluidMid[1]},${pal.fluidMid[2]},0.94)`)
        fluidBack.addColorStop(0.55, `rgba(${pal.fluidDeep[0]},${pal.fluidDeep[1]},${pal.fluidDeep[2]},0.96)`)
        fluidBack.addColorStop(1, `rgba(${pal.doneBot[0]},${pal.doneBot[1]},${pal.doneBot[2]},0.98)`)
        ctx.fillStyle = fluidBack
        ctx.fill()
        ctx.restore()
      }

      // 5. Shimmering pixel matrix inside track & fluid body
      const pixelRadius = Math.max(0.7, cellSize * 0.22)
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * pitch
        const ny = rows > 1 ? r / (rows - 1) : 0.5
        const rimFade = 0.65 + 0.35 * Math.sin(ny * Math.PI)
        const wCol = waveCols[r]

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c
          const x = offsetX + c * pitch
          const ph = phase[idx]
          const sp = speed[idx]
          const bi = bias[idx]
          const tw = twinkle[idx]

          const waveField =
            0.5 +
            0.28 * Math.sin(c * 0.2 - elapsed * 0.95 * shimmerSpeed + ph * 0.35) +
            0.18 * Math.sin(r * 0.52 + elapsed * 0.72 * shimmerSpeed + c * 0.12)
          const sparkle = Math.pow(0.5 + 0.5 * Math.sin(elapsed * sp * 1.45 * shimmerSpeed + ph), 3.4)
          const idleLevel = clamp01(waveField * 0.58 + sparkle * (0.26 + tw * 0.22) + (bi - 0.5) * 0.16)

          const fluidMask =
            p >= 0.999 ? 1 : p <= 0.002 ? 0 : clamp01((wCol - c + 0.6) * 1.18)

          if (fluidMask < 0.01) {
            const tAlpha = (0.08 + idleLevel * 0.18 * (1 + s.hoverMix * 0.35)) * rimFade
            ctx.fillStyle = `rgba(${pal.trackPixel[0]},${pal.trackPixel[1]},${pal.trackPixel[2]},${tAlpha.toFixed(3)})`
            drawRoundedRect(ctx, x, y, cellSize, cellSize, pixelRadius)
            ctx.fill()
          } else {
            const distFromCrest = Math.max(0, wCol - c)
            const crestBand = activeFluid ? Math.exp(-distFromCrest * distFromCrest * 0.22) : 0
            const wakeBand = activeFluid ? Math.exp(-distFromCrest * 0.26) : 0
            const flow =
              0.5 +
              0.5 *
                Math.sin(
                  c * 0.28 - elapsed * (2.2 + s.sloshEnergy * 0.95) + r * 0.45 + Math.sin(elapsed * 1.2 + r) * 0.45,
                )
            const wakeSpark =
              wakeBand *
              Math.pow(0.5 + 0.5 * Math.sin(elapsed * (sp * 2.8 + 1.8) + ph + c * 0.65), 2.4)

            const energy = clamp01(
              idleLevel * 0.44 + flow * 0.3 + wakeSpark * 0.46 + crestBand * 0.85 + s.completionFlash * 0.38,
            )

            let fRgb: [number, number, number]
            if (energy > 0.72) {
              fRgb = lerpRgb(pal.fluidBright, pal.foam, (energy - 0.72) / 0.28)
            } else if (energy > 0.3) {
              fRgb = lerpRgb(pal.fluidMid, pal.fluidBright, (energy - 0.3) / 0.42)
            } else {
              fRgb = lerpRgb(pal.fluidDeep, pal.fluidMid, energy / 0.3)
            }

            const fAlpha = clamp01((0.4 + energy * 0.56) * rimFade * (0.4 + fluidMask * 0.6))
            const pop = crestBand * (cellSize * 0.09)
            ctx.fillStyle = `rgba(${fRgb[0]},${fRgb[1]},${fRgb[2]},${fAlpha.toFixed(3)})`
            drawRoundedRect(
              ctx,
              x - pop * 0.5,
              y - pop * 0.5,
              cellSize + pop,
              cellSize + pop,
              pixelRadius,
            )
            ctx.fill()
          }
        }
      }

      // 6. Soft luminous glow at the moving meniscus
      if (activeFluid) {
        const glowX = offsetX + frontColBase * pitch
        const glowGrad = ctx.createRadialGradient(glowX, h * 0.5, 1, glowX, h * 0.5, Math.max(24, h * 0.9))
        glowGrad.addColorStop(
          0,
          `rgba(${pal.foam[0]},${pal.foam[1]},${pal.foam[2]},${(0.32 * env).toFixed(3)})`,
        )
        glowGrad.addColorStop(
          0.5,
          `rgba(${pal.fluidBright[0]},${pal.fluidBright[1]},${pal.fluidBright[2]},${(0.14 * env).toFixed(3)})`,
        )
        glowGrad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = glowGrad
        ctx.fillRect(0, 0, w, h)
      }

      // 7. Detached grid-snapped splash droplets
      for (let i = 0; i < dropletPool.length; i++) {
        const d = dropletPool[i]
        if (!d.active) continue
        const lifeRatio = 1 - d.life / d.maxLife
        const snapC = Math.round(d.x)
        const snapR = Math.round(d.y)
        if (snapC < 0 || snapC >= cols || snapR < 0 || snapR >= rows) continue
        const dx = offsetX + snapC * pitch
        const dy = offsetY + snapR * pitch
        const dSize = cellSize * (0.85 + d.sizeBoost)
        const dRgb = lerpRgb(pal.fluidBright, pal.foam, lifeRatio)
        ctx.fillStyle = `rgba(${dRgb[0]},${dRgb[1]},${dRgb[2]},${(lifeRatio * 0.92).toFixed(3)})`
        drawRoundedRect(
          ctx,
          dx + (cellSize - dSize) * 0.5,
          dy + (cellSize - dSize) * 0.5,
          dSize,
          dSize,
          pixelRadius,
        )
        ctx.fill()
      }

      // 8. Completion diagonal sheen sweep
      if (s.sheenProgress >= 0 && s.sheenProgress <= 1.15) {
        const sx = lerp(-w * 0.3, w * 1.2, s.sheenProgress)
        const sheen = ctx.createLinearGradient(sx - 56, 0, sx + 56, h)
        sheen.addColorStop(0, 'rgba(255,255,255,0)')
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.44)')
        sheen.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = sheen
        ctx.fillRect(0, 0, w, h)
      }

      // 9. Glossy 3D glass tube bevel
      const gloss = ctx.createLinearGradient(0, 0, 0, h * 0.48)
      gloss.addColorStop(0, 'rgba(255,255,255,0.3)')
      gloss.addColorStop(0.5, 'rgba(255,255,255,0.06)')
      gloss.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gloss
      ctx.fillRect(0, 0, w, h * 0.48)

      const shade = ctx.createLinearGradient(0, h * 0.62, 0, h)
      shade.addColorStop(0, 'rgba(0,0,0,0)')
      shade.addColorStop(1, pal.innerShadow)
      ctx.fillStyle = shade
      ctx.fillRect(0, h * 0.62, w, h * 0.38)

      rafId = requestAnimationFrame(renderFrame)
    }

    rafId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [])

  const sizeSpec = SIZE_SPECS[size]
  const currentLabel = resolveStageText(stages, pctText, label, doneLabel)

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        FONT_STACK,
        className,
      )}
    >
      <div className="flex w-full max-w-[380px] items-center gap-2.5">
        <div className="flex flex-1 flex-col gap-2">
          {(showLabel || showPercent) && (
            <div className="flex items-center justify-between px-1">
              {showLabel ? (
                <span className="flex min-h-[20px] items-center gap-1.5 text-[13.5px] font-medium tracking-[-0.016em] text-zinc-800 antialiased dark:text-zinc-100">
                  <AnimatePresence mode="wait" initial={false}>
                    {isComplete ? (
                      <motion.span
                        key={`done-${currentLabel}`}
                        initial={{ opacity: 0, y: 3, filter: 'blur(1.5px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -3, filter: 'blur(1.5px)' }}
                        transition={{ duration: 0.28, ease: APPLE_EASE }}
                        className={cn('flex items-center gap-1.5', palette.accentText)}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                        <span>{currentLabel}</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key={currentLabel}
                        initial={{ opacity: 0, y: 3, filter: 'blur(1.5px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -3, filter: 'blur(1.5px)' }}
                        transition={{ duration: 0.26, ease: APPLE_EASE }}
                      >
                        {currentLabel}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              ) : (
                <span />
              )}

              {showPercent && (
                <span
                  className={cn(
                    'text-[13px] font-semibold tabular-nums tracking-[-0.015em] antialiased transition-colors duration-300',
                    isComplete ? palette.accentText : 'text-zinc-500 dark:text-zinc-400',
                  )}
                >
                  {pctText}%
                </span>
              )}
            </div>
          )}

          {/* Glossy pixel-fluid progress track */}
          <motion.div
            ref={trackRef}
            role="progressbar"
            aria-label={currentLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pctText}
            onPointerEnter={() => {
              stateRef.current.hovered = true
            }}
            onPointerLeave={() => {
              stateRef.current.hovered = false
              setDragging(false)
            }}
            onPointerDown={(e) => {
              if (e.button !== 0 || isControlled) return
              e.currentTarget.setPointerCapture(e.pointerId)
              setDragging(true)
              setProgressFromPointer(e.clientX)
            }}
            onPointerMove={(e) => {
              if (!dragging || isControlled) return
              setProgressFromPointer(e.clientX)
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            style={{
              boxShadow: palette.glow,
              borderColor: palette.border,
            }}
            className={cn(
              'relative w-full overflow-hidden rounded-full border transition-[border-color,box-shadow] duration-200',
              !isControlled && 'cursor-ew-resize',
              sizeSpec.heightClass,
            )}
          >
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            {/* Crisp inner top rim highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
            />
          </motion.div>
        </div>

        {showSettings && !settingsOpen && (
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open options"
            className={cn('inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
              (showLabel || showPercent) && 'mt-5',
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Minimal icon-first Options drawer */}
      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="pixel-progress-settings"
            initial={{ opacity: 0, x: 12, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className="w-full max-w-[264px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/85 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/85"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
                <span>Options</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('auto')
                    setSize('lg')
                    setPaletteId('blue')
                    setDurationMs(4400)
                    setPixelSize(5)
                    setSlosh(0.75)
                    setShowLabel(true)
                    setShowPercent(true)
                    setSoundOn(false)
                    setScrubPct(62)
                    setStages(initialStages ?? DEFAULT_STAGES)
                  }}
                  aria-label="Reset options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-[11px]">
              {/* Color swatches */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Color</span>
                <div className="flex gap-1.5">
                  {PALETTES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaletteId(opt.id)}
                      aria-label={opt.label}
                      className={cn('h-4 w-4 cursor-pointer rounded-full border transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                        opt.swatch,
                        paletteId === opt.id
                          ? 'scale-115 border-zinc-900 ring-2 ring-zinc-900/20 dark:border-white'
                          : 'border-black/10 opacity-75 hover:opacity-100',
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Mode */}
              {!isControlled && (
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-900/8 bg-zinc-900/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]">
                  {(
                    [
                      { id: 'auto', label: 'Auto', icon: Repeat },
                      { id: 'burst', label: 'Burst', icon: Activity },
                      { id: 'scrub', label: 'Scrub', icon: SlidersHorizontal },
                    ] as const
                  ).map(({ id, label: mLabel, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMode(id)}
                      aria-pressed={mode === id}
                      className={cn('flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[9.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                        mode === id
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{mLabel}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Size */}
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Size</span>
                <div className="flex gap-1">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setSize(sz)
                        setPixelSize(SIZE_SPECS[sz].defaultPx)
                      }}
                      aria-pressed={size === sz}
                      className={cn('w-7 cursor-pointer rounded-md border py-0.5 text-[10px] font-medium uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                        size === sz
                          ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                          : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                      )}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrub level */}
              {!isControlled && mode === 'scrub' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                    <span>Level</span>
                    <span className="font-mono text-[10px]">{scrubPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={scrubPct}
                    onChange={(e) => setScrubPct(Number(e.target.value))}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                  />
                </div>
              )}

              {/* Speed */}
              {mode !== 'scrub' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                    <span>Speed</span>
                    <span className="font-mono text-[10px]">{(durationMs / 1000).toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={1200}
                    max={7000}
                    step={200}
                    value={durationMs}
                    onChange={(e) => setDurationMs(Number(e.target.value))}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                  />
                </div>
              )}

              {/* Pixel size */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Pixel</span>
                  <span className="font-mono text-[10px]">{pixelSize}px</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={8}
                  step={0.5}
                  value={pixelSize}
                  onChange={(e) => setPixelSize(Number(e.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                />
              </div>

              {/* Wave slosh */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Wave</span>
                  <span className="font-mono text-[10px]">{slosh.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={slosh}
                  onChange={(e) => setSlosh(Number(e.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                />
              </div>

              {/* Stage texts editor with + button */}
              <div className="space-y-1.5 border-t border-zinc-900/8 pt-2.5 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">Stages</span>
                  <button
                    type="button"
                    onClick={handleAddStage}
                    aria-label="Add stage text"
                    title="Add stage"
                    className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border border-zinc-900/10 bg-zinc-900/[0.03] text-zinc-600 transition-colors hover:border-zinc-900/20 hover:bg-zinc-900 hover:text-white dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white dark:hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.4} />
                  </button>
                </div>

                <div className="max-h-[148px] space-y-1 overflow-y-auto pr-0.5">
                  {stages.map((st) => {
                    const isActive = resolveStageText(stages, pctText, label, doneLabel) === st.text && pctText >= st.at
                    return (
                      <div
                        key={st.id}
                        className={cn(
                          'flex items-center gap-1 rounded-lg border px-1.5 py-1 transition-colors',
                          isActive
                            ? 'border-zinc-900/20 bg-zinc-900/[0.04] dark:border-white/25 dark:bg-white/[0.06]'
                            : 'border-zinc-900/8 bg-transparent dark:border-white/8',
                        )}
                      >
                        <div className="flex shrink-0 items-center rounded-md bg-zinc-900/[0.05] px-1 py-0.5 dark:bg-white/[0.08]">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={st.at}
                            aria-label="Stage percent"
                            onChange={(e) => {
                              const raw = Number(e.target.value)
                              const clamped = Number.isNaN(raw) ? 0 : Math.max(0, Math.min(100, raw))
                              handleUpdateStage(st.id, { at: clamped })
                            }}
                            onBlur={handleSortStages}
                            onFocus={() => {
                              if (!isControlled && mode === 'scrub') setScrubPct(st.at)
                            }}
                            className="w-7 bg-transparent text-right text-[10px] font-semibold tabular-nums text-zinc-800 outline-none dark:text-zinc-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          />
                          <span className="text-[9.5px] text-zinc-400">%</span>
                        </div>

                        <input
                          type="text"
                          value={st.text}
                          aria-label={`Text at ${st.at}%`}
                          placeholder="Label"
                          onChange={(e) => handleUpdateStage(st.id, { text: e.target.value })}
                          onClick={() => {
                            if (!isControlled && mode === 'scrub') setScrubPct(st.at)
                          }}
                          className="min-w-0 flex-1 bg-transparent px-1 text-[10.5px] font-medium text-zinc-800 placeholder-zinc-400 outline-none dark:text-zinc-100"
                        />

                        {stages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStage(st.id)}
                            aria-label={`Remove ${st.at}% stage`}
                            className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowLabel((v) => !v)}
                  aria-pressed={showLabel}
                  className={cn('flex-1 cursor-pointer rounded-lg border py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                    showLabel
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  Label
                </button>
                <button
                  type="button"
                  onClick={() => setShowPercent((v) => !v)}
                  aria-pressed={showPercent}
                  className={cn('flex-1 cursor-pointer rounded-lg border py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                    showPercent
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  %
                </button>
                <button
                  type="button"
                  onClick={() => setSoundOn((v) => !v)}
                  aria-pressed={soundOn}
                  aria-label="Toggle sound"
                  className={cn('inline-flex w-9 cursor-pointer items-center justify-center rounded-lg border py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                    soundOn
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PixelFluidProgressBar

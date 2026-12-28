import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type BetColor = 'red' | 'black'
export type PocketColor = 'red' | 'black' | 'green'

export interface MinimalRouletteWheelProps {
  defaultBalance?: number
  defaultBet?: number
  compact?: boolean
  className?: string
  onSpinEnd?: (result: {
    number: number
    color: PocketColor
    betColor: BetColor
    won: boolean
    payout: number
  }) => void
}

/** Authentic European single-zero roulette sequence (clockwise from 0) */
const POCKETS: readonly number[] = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
]

const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
])

const BET_STEPS = [10, 25, 50, 100] as const
const POCKET_COUNT = POCKETS.length
const SLICE_RAD = (Math.PI * 2) / POCKET_COUNT
const DEFLECTOR_COUNT = 8
const DEFLECTOR_ANGLES = Array.from(
  { length: DEFLECTOR_COUNT },
  (_, i) => (i * Math.PI * 2) / DEFLECTOR_COUNT + Math.PI / DEFLECTOR_COUNT,
)
const CONE_PANELS = 18

/** Precision European roulette radial geometry (fractions of outer housing radius R) */
const GEO = {
  trackOuter: 0.928,
  apronOuter: 0.858,
  deflectorR: 0.836,
  numberOuter: 0.808,
  numberInner: 0.684,
  labelR: 0.746,
  pocketOuter: 0.684,
  pocketInner: 0.506,
  coneR: 0.494,
  ballR: 0.031,
  ballTrackR: 0.892,
  ballPocketMaxR: 0.642,
  ballPocketMinR: 0.548,
  ballRestR: 0.594,
} as const

const FIXED_DT = 1 / 240
const G_SLOPE = 27.5
const G_POCKET = 6.2
const G_Z = 10.5
const FRET_CLIMB_SPEED = 1.75

const FONT_STACK =
  "font-['SF_Pro_Display',-apple-system,BlinkMacSystemFont,'Inter',sans-serif]"

function getPocketColor(num: number): PocketColor {
  if (num === 0) return 'green'
  return RED_NUMBERS.has(num) ? 'red' : 'black'
}

function formatMoney(n: number) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

function normAngle(a: number) {
  const tau = Math.PI * 2
  return ((a % tau) + tau) % tau
}

function shortestAngleDiff(a: number, b: number) {
  const tau = Math.PI * 2
  return ((((a - b) % tau) + tau * 1.5) % tau) - Math.PI
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}

/** Draw a sculpted brushed champagne-brass retaining ring with recessed bevel depth */
function drawBrassRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  thickness: number,
  dark: boolean,
) {
  // Subtle dark outer seating shadow
  ctx.beginPath()
  ctx.arc(cx, cy, radius + thickness * 0.65, 0, Math.PI * 2)
  ctx.strokeStyle = dark ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.28)'
  ctx.lineWidth = thickness * 0.75
  ctx.stroke()

  // Main brushed champagne-gold metallic band
  if (typeof ctx.createConicGradient === 'function') {
    const cg = ctx.createConicGradient(-Math.PI * 0.75, cx, cy)
    if (dark) {
      cg.addColorStop(0, '#ead49d')
      cg.addColorStop(0.14, '#a2854d')
      cg.addColorStop(0.3, '#dfd0a4')
      cg.addColorStop(0.48, '#6e5730')
      cg.addColorStop(0.64, '#d3b87a')
      cg.addColorStop(0.82, '#8b703e')
      cg.addColorStop(1, '#ead49d')
    } else {
      cg.addColorStop(0, '#f2dfb0')
      cg.addColorStop(0.16, '#ad8e54')
      cg.addColorStop(0.33, '#e4cf96')
      cg.addColorStop(0.52, '#7d6338')
      cg.addColorStop(0.68, '#dac082')
      cg.addColorStop(0.85, '#9d8049')
      cg.addColorStop(1, '#f2dfb0')
    }
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.strokeStyle = cg
    ctx.lineWidth = thickness
    ctx.stroke()
  } else {
    const lg = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius)
    lg.addColorStop(0, '#f0dba8')
    lg.addColorStop(0.5, '#9b7e48')
    lg.addColorStop(1, '#6f5830')
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.strokeStyle = lg
    ctx.lineWidth = thickness
    ctx.stroke()
  }

  // Crisp top specular ridge highlight
  ctx.beginPath()
  ctx.arc(cx, cy, radius + thickness * 0.14, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,248,225,0.48)'
  ctx.lineWidth = Math.max(0.7, thickness * 0.18)
  ctx.stroke()

  // Inner edge shadow casting onto surface below
  ctx.beginPath()
  ctx.arc(cx, cy, radius - thickness * 0.56, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'
  ctx.lineWidth = Math.max(0.9, thickness * 0.34)
  ctx.stroke()
}

/**
 * Pre-renders the high-depth rotating wheelhead onto an offscreen canvas:
 * lacquer enamel number ring, deeply recessed pocket bays, beveled brass fret dividers,
 * stepped brass retaining rings, and brushed-steel conical center with 18 radial seams.
 */
function buildWheelSprite(size: number, dpr: number, dark: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(size * dpr)
  canvas.height = Math.round(size * dpr)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const cx = size / 2
  const cy = size / 2
  const R = size * 0.472
  const numOut = R * GEO.numberOuter
  const numIn = R * GEO.numberInner
  const labelR = R * GEO.labelR
  const pOut = R * GEO.pocketOuter
  const pIn = R * GEO.pocketInner
  const coneR = R * GEO.coneR

  // Deep recessed foundation under wheelhead
  ctx.beginPath()
  ctx.arc(cx, cy, numOut + 3, 0, Math.PI * 2)
  ctx.fillStyle = '#09090b'
  ctx.fill()

  for (let i = 0; i < POCKET_COUNT; i++) {
    const num = POCKETS[i]
    const pColor = getPocketColor(num)
    const a0 = i * SLICE_RAD - SLICE_RAD / 2
    const a1 = a0 + SLICE_RAD

    // 1. Sloped enamel number tile
    ctx.beginPath()
    ctx.arc(cx, cy, numOut, a0, a1)
    ctx.arc(cx, cy, numIn, a1, a0, true)
    ctx.closePath()

    if (pColor === 'red') {
      ctx.fillStyle = '#c42e27'
    } else if (pColor === 'green') {
      ctx.fillStyle = '#15823d'
    } else {
      ctx.fillStyle = '#1d1d21'
    }
    ctx.fill()

    // Fine warm-brass inlaid divider hairline between number tiles
    ctx.strokeStyle = 'rgba(220,196,144,0.42)'
    ctx.lineWidth = 0.72
    ctx.stroke()

    // 2. Deeply recessed colored pocket bay
    ctx.beginPath()
    ctx.arc(cx, cy, pOut, a0, a1)
    ctx.arc(cx, cy, pIn, a1, a0, true)
    ctx.closePath()

    if (pColor === 'red') {
      ctx.fillStyle = '#99211c'
    } else if (pColor === 'green') {
      ctx.fillStyle = '#0e5d2b'
    } else {
      ctx.fillStyle = '#111114'
    }
    ctx.fill()

    // Crisp, tall, high-visibility warm-white numeral
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(i * SLICE_RAD + Math.PI / 2)
    const fz = Math.max(10.2, R * 0.077)
    ctx.font = `600 ${fz}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(0,0,0,0.48)'
    ctx.shadowBlur = 1.6
    ctx.shadowOffsetY = 0.6
    ctx.fillStyle = '#faf8f2'
    ctx.fillText(String(num), 0, -labelR)
    ctx.restore()
  }

  // Deep radial slope bevel on number ring
  const numSlope = ctx.createRadialGradient(cx, cy, numIn, cx, cy, numOut)
  numSlope.addColorStop(0, 'rgba(0,0,0,0.42)')
  numSlope.addColorStop(0.22, 'rgba(0,0,0,0.06)')
  numSlope.addColorStop(0.55, 'rgba(255,250,235,0.09)')
  numSlope.addColorStop(0.84, 'rgba(0,0,0,0.12)')
  numSlope.addColorStop(1, 'rgba(0,0,0,0.45)')
  ctx.beginPath()
  ctx.arc(cx, cy, numOut, 0, Math.PI * 2)
  ctx.arc(cx, cy, numIn, 0, Math.PI * 2, true)
  ctx.fillStyle = numSlope
  ctx.fill()

  // Dramatic sculpted depth gradient inside pocket bays (curved bowl floor + overhang shadow)
  const pocketDepth = ctx.createRadialGradient(cx, cy, pIn, cx, cy, pOut)
  pocketDepth.addColorStop(0, 'rgba(0,0,0,0.68)')
  pocketDepth.addColorStop(0.22, 'rgba(0,0,0,0.22)')
  pocketDepth.addColorStop(0.52, 'rgba(255,255,255,0.04)')
  pocketDepth.addColorStop(0.76, 'rgba(0,0,0,0.18)')
  pocketDepth.addColorStop(1, 'rgba(0,0,0,0.72)')
  ctx.beginPath()
  ctx.arc(cx, cy, pOut, 0, Math.PI * 2)
  ctx.arc(cx, cy, pIn, 0, Math.PI * 2, true)
  ctx.fillStyle = pocketDepth
  ctx.fill()

  // Raised beveled champagne-brass pocket fret dividers with deep cast side-shadows
  for (let i = 0; i < POCKET_COUNT; i++) {
    const a = i * SLICE_RAD - SLICE_RAD / 2
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    const x0 = cx + cos * pIn
    const y0 = cy + sin * pIn
    const x1 = cx + cos * pOut
    const y1 = cy + sin * pOut

    // Dark base shadow groove on both sides of raised fret
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.strokeStyle = 'rgba(0,0,0,0.72)'
    ctx.lineWidth = Math.max(2.6, R * 0.017)
    ctx.stroke()

    // Mid antique-brass body
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.strokeStyle = '#b99c62'
    ctx.lineWidth = Math.max(1.3, R * 0.0085)
    ctx.stroke()

    // Bright top ridge highlight
    ctx.beginPath()
    ctx.moveTo(x0 - sin * 0.35, y0 + cos * 0.35)
    ctx.lineTo(x1 - sin * 0.35, y1 + cos * 0.35)
    ctx.strokeStyle = '#f2e2b8'
    ctx.lineWidth = 0.65
    ctx.stroke()
  }

  // Three iconic stepped champagne-gold retaining rings (outer, mid, inner cone collar)
  drawBrassRing(ctx, cx, cy, numOut, Math.max(2.6, R * 0.022), dark)
  drawBrassRing(ctx, cx, cy, pOut, Math.max(3.1, R * 0.026), dark)
  drawBrassRing(ctx, cx, cy, pIn - R * 0.002, Math.max(3.2, R * 0.026), dark)

  // Brushed silver/steel conical center dome with 18 radial seam lines
  if (typeof ctx.createConicGradient === 'function') {
    const coneMetal = ctx.createConicGradient(-Math.PI * 0.72, cx, cy)
    coneMetal.addColorStop(0, '#dadde2')
    coneMetal.addColorStop(0.11, '#a9aeb7')
    coneMetal.addColorStop(0.24, '#e7eaee')
    coneMetal.addColorStop(0.38, '#8d929b')
    coneMetal.addColorStop(0.52, '#c8ccd2')
    coneMetal.addColorStop(0.67, '#7c818a')
    coneMetal.addColorStop(0.81, '#dfe2e7')
    coneMetal.addColorStop(0.92, '#a1a6af')
    coneMetal.addColorStop(1, '#dadde2')
    ctx.beginPath()
    ctx.arc(cx, cy, coneR, 0, Math.PI * 2)
    ctx.fillStyle = coneMetal
    ctx.fill()
  } else {
    const lg = ctx.createLinearGradient(cx - coneR, cy - coneR, cx + coneR, cy + coneR)
    lg.addColorStop(0, '#e5e7eb')
    lg.addColorStop(0.5, '#9ea3ac')
    lg.addColorStop(1, '#787d86')
    ctx.beginPath()
    ctx.arc(cx, cy, coneR, 0, Math.PI * 2)
    ctx.fillStyle = lg
    ctx.fill()
  }

  // Subtle conical radial slope gradient (outer rim slightly darker, center catches soft light)
  const coneSlope = ctx.createRadialGradient(cx, cy, 0, cx, cy, coneR)
  coneSlope.addColorStop(0, 'rgba(255,255,255,0.22)')
  coneSlope.addColorStop(0.55, 'rgba(255,255,255,0.02)')
  coneSlope.addColorStop(0.9, 'rgba(0,0,0,0.16)')
  coneSlope.addColorStop(1, 'rgba(0,0,0,0.42)')
  ctx.beginPath()
  ctx.arc(cx, cy, coneR, 0, Math.PI * 2)
  ctx.fillStyle = coneSlope
  ctx.fill()

  // 18 engraved radial brushed-steel panel seams radiating from the boss
  for (let i = 0; i < CONE_PANELS; i++) {
    const a = (i * Math.PI * 2) / CONE_PANELS
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    const r0 = coneR * 0.14
    const r1 = coneR * 0.992

    ctx.beginPath()
    ctx.moveTo(cx + cos * r0, cy + sin * r0)
    ctx.lineTo(cx + cos * r1, cy + sin * r1)
    ctx.strokeStyle = 'rgba(20,22,26,0.46)'
    ctx.lineWidth = 0.85
    ctx.stroke()

    // Fine adjacent catch-light edge so each seam feels physically machined
    ctx.beginPath()
    ctx.moveTo(cx + cos * r0 - sin * 0.7, cy + sin * r0 + cos * 0.7)
    ctx.lineTo(cx + cos * r1 - sin * 0.7, cy + sin * r1 + cos * 0.7)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'
    ctx.lineWidth = 0.55
    ctx.stroke()
  }

  // Subtle concentric machined ring groove near outer edge of cone
  ctx.beginPath()
  ctx.arc(cx, cy, coneR * 0.94, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'
  ctx.lineWidth = 0.75
  ctx.stroke()

  return canvas
}

/**
 * Draws the sculpted 4-arm champagne-brass roulette turret cross & stepped central boss.
 * Shadows are cast in fixed world space (toward bottom-right) so the overhead studio light
 * feels physically real as the turret spins.
 */
function drawTurretCross(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  coneR: number,
  angle: number,
) {
  const armLen = coneR * 0.74
  const armBaseW = Math.max(4.4, coneR * 0.095)
  const armTipW = Math.max(2.0, coneR * 0.036)
  const knobR = Math.max(3.1, coneR * 0.056)
  const bossR = Math.max(11, coneR * 0.21)
  const shX = Math.max(2.2, coneR * 0.042)
  const shY = Math.max(3.2, coneR * 0.062)

  // 1. Cast shadow in FIXED world space onto the brushed steel cone
  ctx.save()
  ctx.translate(cx + shX, cy + shY)
  ctx.rotate(angle)
  ctx.fillStyle = 'rgba(0,0,0,0.32)'
  ctx.shadowColor = 'rgba(0,0,0,0.4)'
  ctx.shadowBlur = Math.max(4, coneR * 0.09)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 2)
    ctx.beginPath()
    ctx.moveTo(0, -armBaseW)
    ctx.lineTo(armLen - knobR * 0.6, -armTipW)
    ctx.lineTo(armLen - knobR * 0.6, armTipW)
    ctx.lineTo(0, armBaseW)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.arc(armLen, 0, knobR * 1.05, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, 0, bossR * 1.04, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // 2. Sculpted 4-arm champagne-brass turret body rotating with the wheel
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)

  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 2)

    // Tapered rounded arm cylinder gradient (cross-axis specular lighting)
    const armGrad = ctx.createLinearGradient(0, -armBaseW, 0, armBaseW)
    armGrad.addColorStop(0, '#6e562d')
    armGrad.addColorStop(0.24, '#cfb376')
    armGrad.addColorStop(0.42, '#f4e4bc')
    armGrad.addColorStop(0.68, '#b59454')
    armGrad.addColorStop(1, '#5d4723')

    ctx.beginPath()
    ctx.moveTo(bossR * 0.55, -armBaseW * 0.85)
    ctx.lineTo(armLen - knobR * 0.75, -armTipW * 0.9)
    ctx.lineTo(armLen - knobR * 0.75, armTipW * 0.9)
    ctx.lineTo(bossR * 0.55, armBaseW * 0.85)
    ctx.closePath()
    ctx.fillStyle = armGrad
    ctx.fill()

    // Turned collar ring where arm meets boss
    const collarR = bossR * 0.98
    ctx.fillStyle = '#8b6f3b'
    ctx.fillRect(collarR - 1.5, -armBaseW * 0.78, 3.2, armBaseW * 1.56)
    ctx.fillStyle = 'rgba(255,244,212,0.7)'
    ctx.fillRect(collarR - 0.6, -armBaseW * 0.62, 1.3, armBaseW * 1.24)

    // Turned neck collar right behind spherical finial knob
    ctx.fillStyle = '#735a30'
    ctx.fillRect(armLen - knobR * 1.15, -armTipW * 1.3, 2.2, armTipW * 2.6)

    // Spherical brass finial knob
    const kGrad = ctx.createRadialGradient(
      armLen - knobR * 0.34,
      -knobR * 0.34,
      0.3,
      armLen,
      0,
      knobR,
    )
    kGrad.addColorStop(0, '#fff7de')
    kGrad.addColorStop(0.35, '#e2c98d')
    kGrad.addColorStop(0.72, '#9b7d43')
    kGrad.addColorStop(1, '#4f3b1a')
    ctx.beginPath()
    ctx.arc(armLen, 0, knobR, 0, Math.PI * 2)
    ctx.fillStyle = kGrad
    ctx.fill()

    ctx.restore()
  }

  // Stepped central turret flange ring
  const flangeGrad = ctx.createRadialGradient(-bossR * 0.28, -bossR * 0.28, bossR * 0.1, 0, 0, bossR)
  flangeGrad.addColorStop(0, '#f4e5bf')
  flangeGrad.addColorStop(0.5, '#ba995a')
  flangeGrad.addColorStop(0.84, '#735a2f')
  flangeGrad.addColorStop(1, '#4a3819')
  ctx.beginPath()
  ctx.arc(0, 0, bossR, 0, Math.PI * 2)
  ctx.fillStyle = flangeGrad
  ctx.fill()

  // Crisp turned step groove on boss
  ctx.beginPath()
  ctx.arc(0, 0, bossR * 0.74, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(42,30,12,0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // Central rounded brass dome cap
  const capR = bossR * 0.68
  const capGrad = ctx.createRadialGradient(-capR * 0.32, -capR * 0.36, 0.5, 0, 0, capR)
  capGrad.addColorStop(0, '#fff8e3')
  capGrad.addColorStop(0.34, '#e6ce92')
  capGrad.addColorStop(0.72, '#9d7f46')
  capGrad.addColorStop(1, '#58421e')
  ctx.beginPath()
  ctx.arc(0, 0, capR, 0, Math.PI * 2)
  ctx.fillStyle = capGrad
  ctx.fill()

  // Fine inner cap specular catch dot
  ctx.beginPath()
  ctx.arc(-capR * 0.26, -capR * 0.28, Math.max(1.2, capR * 0.22), 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,252,240,0.68)'
  ctx.fill()

  ctx.restore()
}

type TapSurface = 'deflector' | 'fret' | 'pocket'

/**
 * Minimal, physical micro-acoustic audio engine.
 * Models ceramic-ivory ball micro-impacts using shaped filtered noise transients
 * and brief damped body resonances instead of synthetic pitch-swept oscillators.
 */
function createRouletteAudio() {
  let ctx: AudioContext | null = null
  let bus: AudioNode | null = null
  let noiseBuf: AudioBuffer | null = null
  let rollSrc: AudioBufferSourceNode | null = null
  let rollFilter: BiquadFilterNode | null = null
  let rollGain: GainNode | null = null
  let lastTapMs = 0

  const buildNoiseBuffer = (ac: AudioContext, seconds: number) => {
    const len = Math.floor(ac.sampleRate * seconds)
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const data = buf.getChannelData(0)
    let b0 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.62 * b0 + 0.38 * w
      data[i] = b0 * 1.45
    }
    return buf
  }

  const ensure = () => {
    if (typeof window === 'undefined') return null
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 4600
      lp.Q.value = 0.65

      const master = ctx.createGain()
      master.gain.value = 0.9
      lp.connect(master)
      master.connect(ctx.destination)
      bus = lp
      noiseBuf = buildNoiseBuffer(ctx, 1.0)
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    return ctx
  }

  const getBus = (ac: AudioContext) => bus ?? ac.destination

  const stopRoll = () => {
    if (rollGain && ctx) {
      try {
        rollGain.gain.cancelScheduledValues(ctx.currentTime)
        rollGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03)
      } catch {
        // ignore if already stopped
      }
    }
  }

  return {
    updateRoll(active: boolean, speedNorm: number) {
      if (!active || speedNorm < 0.08) {
        stopRoll()
        return
      }
      const ac = ensure()
      if (!ac || !noiseBuf) return
      if (!rollSrc) {
        rollSrc = ac.createBufferSource()
        rollSrc.buffer = noiseBuf
        rollSrc.loop = true

        rollFilter = ac.createBiquadFilter()
        rollFilter.type = 'bandpass'
        rollFilter.frequency.value = 1350
        rollFilter.Q.value = 2.6

        rollGain = ac.createGain()
        rollGain.gain.value = 0.0001

        rollSrc.connect(rollFilter)
        rollFilter.connect(rollGain)
        rollGain.connect(getBus(ac))
        rollSrc.start()
      }
      const now = ac.currentTime
      const targetFreq = 980 + speedNorm * 880
      const targetGain = clamp(Math.pow(speedNorm, 1.35) * 0.017, 0.0001, 0.018)
      rollFilter?.frequency.setTargetAtTime(targetFreq, now, 0.045)
      rollGain?.gain.setTargetAtTime(targetGain, now, 0.04)
    },

    ballTap(intensity: number, surface: TapSurface) {
      const ac = ensure()
      if (!ac || !noiseBuf) return
      const nowMs = performance.now()
      const minGap = surface === 'deflector' ? 28 : 24
      if (nowMs - lastTapMs < minGap) return
      lastTapMs = nowMs

      const amp = Math.pow(clamp(intensity, 0.08, 1), 1.3)
      const now = ac.currentTime
      const jitter = 0.92 + Math.random() * 0.16

      const burst = ac.createBufferSource()
      burst.buffer = noiseBuf
      const startOffset = Math.random() * 0.65

      const bp = ac.createBiquadFilter()
      bp.type = 'bandpass'
      const nFreq =
        surface === 'deflector' ? 3050 : surface === 'fret' ? 1920 : 1120
      bp.frequency.setValueAtTime(nFreq * jitter, now)
      bp.Q.value = surface === 'deflector' ? 3.4 : surface === 'fret' ? 3.9 : 2.5

      const nGain = ac.createGain()
      const nPeak =
        (surface === 'deflector' ? 0.085 : surface === 'fret' ? 0.068 : 0.052) * amp
      const nDur = surface === 'deflector' ? 0.015 : surface === 'fret' ? 0.013 : 0.018
      nGain.gain.setValueAtTime(0.0001, now)
      nGain.gain.linearRampToValueAtTime(nPeak, now + 0.0012)
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + nDur)

      burst.connect(bp)
      bp.connect(nGain)
      nGain.connect(getBus(ac))
      burst.start(now, startOffset, nDur + 0.01)

      const osc = ac.createOscillator()
      const oGain = ac.createGain()
      osc.type = 'sine'
      const bFreq =
        surface === 'deflector' ? 1580 : surface === 'fret' ? 880 : 410
      osc.frequency.setValueAtTime(bFreq * jitter, now)
      const oPeak =
        (surface === 'deflector' ? 0.016 : surface === 'fret' ? 0.014 : 0.018) * amp
      const oDur = surface === 'deflector' ? 0.016 : surface === 'fret' ? 0.014 : 0.022
      oGain.gain.setValueAtTime(0.0001, now)
      oGain.gain.linearRampToValueAtTime(oPeak, now + 0.001)
      oGain.gain.exponentialRampToValueAtTime(0.0001, now + oDur)
      osc.connect(oGain)
      oGain.connect(getBus(ac))
      osc.start(now)
      osc.stop(now + oDur + 0.006)
    },

    result(won: boolean) {
      stopRoll()
      const ac = ensure()
      if (!ac) return
      const now = ac.currentTime

      if (won) {
        const notes = [523.25, 783.99]
        notes.forEach((freq, i) => {
          const osc = ac.createOscillator()
          const gain = ac.createGain()
          osc.type = 'sine'
          const t = now + i * 0.055
          osc.frequency.setValueAtTime(freq, t)
          gain.gain.setValueAtTime(0.0001, t)
          gain.gain.linearRampToValueAtTime(i === 0 ? 0.032 : 0.024, t + 0.006)
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
          osc.connect(gain)
          gain.connect(getBus(ac))
          osc.start(t)
          osc.stop(t + 0.31)
        })
      } else {
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(192, now)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.linearRampToValueAtTime(0.022, now + 0.004)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
        osc.connect(gain)
        gain.connect(getBus(ac))
        osc.start(now)
        osc.stop(now + 0.1)
      }
    },

    mute() {
      stopRoll()
    },

    dispose() {
      stopRoll()
      try {
        rollSrc?.stop()
        rollSrc?.disconnect()
      } catch {
        // ignore
      }
      rollSrc = null
      rollFilter = null
      rollGain = null
      bus = null
      if (ctx) {
        ctx.close().catch(() => {})
        ctx = null
      }
    },
  }
}

/** Crisp 3×5 pixel bitmap font for digits 0–9 inside the cubic Rubik readout */
const PIXEL_DIGITS: Record<string, readonly number[]> = {
  '0': [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1],
  '1': [0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1],
  '2': [1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1],
  '3': [1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
  '4': [1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1],
  '5': [1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1],
  '6': [1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0],
  '8': [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
}

/** Rubik 3×3 micro-tile shade palettes blending tactile depth with Apple polish */
const RUBIK_FACES: Record<PocketColor, readonly string[]> = {
  red: [
    '#e4443d', '#c72f28', '#d93830',
    '#b82620', '#cf342d', '#e84e47',
    '#d0352e', '#a9201b', '#c42b24',
  ],
  green: [
    '#1fa051', '#147a3b', '#1b8f47',
    '#116b33', '#198943', '#22ab57',
    '#178240', '#0e5c2b', '#167d3d',
  ],
  black: [
    '#2c2c33', '#1d1d22', '#26262c',
    '#18181c', '#222228', '#313138',
    '#202025', '#151518', '#28282e',
  ],
}

const RUBIK_ORBIT = [0, 1, 2, 5, 8, 7, 6, 3] as const

function RubikPixelDisplay({
  number,
  color,
  spinning,
  reduced,
  compact,
  settleSeq,
}: {
  number: number
  color: PocketColor
  spinning: boolean
  reduced: boolean
  compact: boolean
  settleSeq: number
}) {
  const [spinStep, setSpinStep] = useState(0)

  useEffect(() => {
    if (!spinning || reduced) return
    const id = window.setInterval(() => setSpinStep((s) => s + 1), 130)
    return () => window.clearInterval(id)
  }, [spinning, reduced])

  const paletteCycle: PocketColor[] = ['red', 'black', 'green']
  const faceColor: PocketColor = spinning && !reduced
    ? paletteCycle[Math.floor(spinStep / 3) % 3]
    : color
  const tiles = RUBIK_FACES[faceColor]

  const digits = String(number).split('')
  const cols = digits.length === 1 ? 3 : 7
  const rows = 5
  const padX = digits.length === 1 ? 2.5 : 0.9
  const padY = 1.65
  const viewW = cols + padX * 2
  const viewH = rows + padY * 2

  const activeOrbitCell = RUBIK_ORBIT[spinStep % RUBIK_ORBIT.length]
  const trailOrbitCell = RUBIK_ORBIT[(spinStep + RUBIK_ORBIT.length - 1) % RUBIK_ORBIT.length]

  return (
    <div
      style={{ perspective: 340 }}
      className={cn(
        'relative shrink-0',
        compact ? 'h-[52px] w-[52px]' : 'h-[58px] w-[58px]',
      )}
    >
      <motion.div
        animate={
          spinning && !reduced
            ? {
                rotateX: [0, -10, 6, -4, 0],
                rotateY: [0, 14, -10, 8, 0],
                scale: 0.97,
              }
            : { rotateX: 0, rotateY: 0, scale: 1 }
        }
        transition={
          spinning && !reduced
            ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 360, damping: 24 }
        }
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={spinning ? 'rubik-spin' : `rubik-${settleSeq}-${number}`}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0.35, rotateX: -78, rotateY: 16, scale: 0.86 }
            }
            animate={{ opacity: 1, rotateX: 0, rotateY: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, rotateX: 68, rotateY: -12, scale: 0.88 }
            }
            transition={{ type: 'spring', stiffness: 390, damping: 24, mass: 0.75 }}
            aria-label={spinning ? 'Spinning' : `Result ${number} ${color}`}
            className={cn(
              'relative flex h-full w-full overflow-hidden rounded-[15px] p-[3px]',
              'border shadow-[inset_0_1px_0_rgba(255,255,255,0.42),inset_0_-1.5px_0_rgba(0,0,0,0.34)]',
              faceColor === 'red'
                ? 'border-red-300/45 bg-[#5a110e] shadow-[0_10px_22px_-8px_rgba(217,48,40,0.58),0_2px_6px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.38)]'
                : faceColor === 'green'
                  ? 'border-emerald-300/45 bg-[#09361a] shadow-[0_10px_22px_-8px_rgba(24,145,73,0.52),0_2px_6px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.38)]'
                  : 'border-white/20 bg-[#0b0b0d] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.62),0_2px_6px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.24)]',
            )}
          >
            {/* 3×3 Rubik Cube Sub-Tile Mosaic */}
            <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-[2px]">
              {tiles.map((hex, i) => {
                const isOrbitHead = spinning && !reduced && i === activeOrbitCell
                const isOrbitTail = spinning && !reduced && i === trailOrbitCell
                const shiftIdx = spinning && !reduced ? (i + spinStep) % tiles.length : i
                return (
                  <span
                    key={i}
                    style={{ backgroundColor: tiles[shiftIdx] ?? hex }}
                    className={cn(
                      'relative rounded-[3.5px] transition-colors duration-150',
                      'shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.28)]',
                      isOrbitHead && 'brightness-135',
                      isOrbitTail && 'brightness-115',
                    )}
                  >
                    {isOrbitHead && (
                      <span className="absolute inset-[26%] rounded-[2px] bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                    )}
                    {isOrbitTail && (
                      <span className="absolute inset-[32%] rounded-[2px] bg-white/55" />
                    )}
                  </span>
                )
              })}
            </div>

            {/* Crisp Rounded Pixel Bitmap Numeral (when settled) */}
            {!spinning && (
              <svg
                viewBox={`0 0 ${viewW} ${viewH}`}
                className="pointer-events-none absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] drop-shadow-[0_1.2px_2px_rgba(0,0,0,0.58)]"
                shapeRendering="geometricPrecision"
              >
                {/* Faint recessed dot-matrix guide grid for tactile pixel feel */}
                {Array.from({ length: rows }).map((_, r) =>
                  Array.from({ length: cols }).map((__, c) => (
                    <rect
                      key={`bg-${r}-${c}`}
                      x={padX + c + 0.14}
                      y={padY + r + 0.14}
                      width={0.72}
                      height={0.72}
                      rx={0.2}
                      fill="rgba(0,0,0,0.16)"
                    />
                  )),
                )}

                {/* Crisp luminous pixel digits */}
                {digits.map((ch, dIdx) => {
                  const bitmap = PIXEL_DIGITS[ch] ?? PIXEL_DIGITS['0']
                  const ox = padX + dIdx * 4
                  return bitmap.map((on, i) => {
                    if (!on) return null
                    const r = Math.floor(i / 3)
                    const c = i % 3
                    return (
                      <rect
                        key={`px-${dIdx}-${i}`}
                        x={ox + c + 0.08}
                        y={padY + r + 0.08}
                        width={0.84}
                        height={0.84}
                        rx={0.22}
                        fill="#ffffff"
                      />
                    )
                  })
                })}
              </svg>
            )}

            {/* Glossy top-left diagonal glass sheen */}
            <span className="pointer-events-none absolute inset-0 rounded-[14px] bg-gradient-to-br from-white/24 via-transparent to-black/22" />

            {/* Crisp specular glint sweep on every fresh result settle */}
            {!spinning && !reduced && (
              <motion.span
                key={`glint-${settleSeq}`}
                initial={{ x: '-140%', opacity: 0 }}
                animate={{ x: '160%', opacity: [0, 0.85, 0] }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

function RollingDigit({ char }: { char: string }) {
  return (
    <span className="relative inline-flex h-[1.12em] items-center justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={{ y: '58%', opacity: 0, filter: 'blur(1.5px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-58%', opacity: 0, filter: 'blur(1.5px)' }}
          transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.6 }}
          className="inline-block will-change-transform"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function RollingValue({ value }: { value: string }) {
  return (
    <span className="inline-flex items-baseline tabular-nums">
      {value.split('').map((ch, idx) => (
        <span key={`${idx}-${ch === ',' || ch === '$' ? 'p' : 'd'}`} className="inline-flex">
          {ch === ',' || ch === '$' ? <span>{ch}</span> : <RollingDigit char={ch} />}
        </span>
      ))}
    </span>
  )
}

type SpinPhase = 'idle' | 'track' | 'apron' | 'pocket'

interface PhysicsState {
  active: boolean
  reduced: boolean
  elapsed: number
  phase: SpinPhase
  wheelVel: number
  ballVel: number
  ballR: number
  ballVR: number
  ballZ: number
  ballVZ: number
  deflectorCd: number
  fretCd: number
  lockedPocketIdx: number
  lockOffset: number
  pocketCaptures: number
  reducedDuration: number
  reducedWheelStart: number
  reducedWheelEnd: number
  reducedBallStart: number
  reducedBallEnd: number
  reducedWinIdx: number
}

interface HistoryDot {
  id: number
  num: number
  color: PocketColor
}

export function MinimalRouletteWheel({
  defaultBalance = 1000,
  defaultBet = 25,
  compact = false,
  className,
  onSpinEnd,
}: MinimalRouletteWheelProps) {
  const [balance, setBalance] = useState(defaultBalance)
  const [bet, setBet] = useState(defaultBet)
  const [spinning, setSpinning] = useState(false)
  const [activeBetColor, setActiveBetColor] = useState<BetColor | null>(null)
  const [landedNum, setLandedNum] = useState<number>(0)
  const [landedColor, setLandedColor] = useState<PocketColor>('green')
  const [lastOutcome, setLastOutcome] = useState<{
    id: number
    won: boolean
    delta: number
    color: PocketColor
  } | null>(null)
  const [history, setHistory] = useState<HistoryDot[]>([])
  const [settleSeq, setSettleSeq] = useState(0)
  const [wheelPulse, setWheelPulse] = useState(false)
  const [sound, setSound] = useState(false)
  const [reduced, setReduced] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<ReturnType<typeof createRouletteAudio> | null>(null)

  const wheelAngleRef = useRef(-Math.PI / 2)
  const ballAngleRef = useRef(-Math.PI / 2)
  const ballRadiusFracRef = useRef<number>(GEO.ballRestR)
  const ballZRef = useRef(0)
  const deflectorFlashRef = useRef<number[]>(new Array(DEFLECTOR_COUNT).fill(0))
  const physicsRef = useRef<PhysicsState>({
    active: false,
    reduced: false,
    elapsed: 0,
    phase: 'idle',
    wheelVel: 0,
    ballVel: 0,
    ballR: GEO.ballRestR,
    ballVR: 0,
    ballZ: 0,
    ballVZ: 0,
    deflectorCd: 0,
    fretCd: 0,
    lockedPocketIdx: -1,
    lockOffset: 0,
    pocketCaptures: 0,
    reducedDuration: 0.65,
    reducedWheelStart: 0,
    reducedWheelEnd: 0,
    reducedBallStart: 0,
    reducedBallEnd: 0,
    reducedWinIdx: 0,
  })
  const currentBetRef = useRef<{ color: BetColor; amount: number } | null>(null)
  const hasSpunRef = useRef(false)
  const winGlowRef = useRef(0)
  const winPocketIdxRef = useRef<number>(0)
  const isDarkRef = useRef(true)
  const soundRef = useRef(false)
  const reducedRef = useRef(false)
  const onSpinEndRef = useRef(onSpinEnd)
  const idRef = useRef(1)

  soundRef.current = sound
  reducedRef.current = reduced
  onSpinEndRef.current = onSpinEnd

  useEffect(() => {
    const audio = createRouletteAudio()
    audioRef.current = audio
    return () => {
      audio.dispose()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sound) audioRef.current?.mute()
  }, [sound])

  useEffect(() => {
    const sync = () => {
      isDarkRef.current = document.documentElement.classList.contains('dark')
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!lastOutcome) return
    const t = window.setTimeout(() => setLastOutcome(null), 1800)
    return () => window.clearTimeout(t)
  }, [lastOutcome])

  const triggerSpin = useCallback(
    (chosenColor: BetColor) => {
      if (physicsRef.current.active) return
      const wager = Math.min(bet, balance)
      if (balance < 1 || wager <= 0) return

      setBalance((prev) => Math.max(0, prev - wager))
      setActiveBetColor(chosenColor)
      setSpinning(true)
      setLastOutcome(null)
      winGlowRef.current = 0
      currentBetRef.current = { color: chosenColor, amount: wager }

      const p = physicsRef.current
      p.active = true
      p.elapsed = 0
      p.phase = 'track'
      p.deflectorCd = 0
      p.fretCd = 0
      p.lockedPocketIdx = -1
      p.lockOffset = 0
      p.pocketCaptures = 0

      if (reducedRef.current) {
        const winIdx = Math.floor(Math.random() * POCKET_COUNT)
        const wStart = wheelAngleRef.current
        const wEnd = wStart + Math.PI * 2 + Math.random() * Math.PI * 2
        const pocketWorldEnd = wEnd + winIdx * SLICE_RAD
        const bStart = ballAngleRef.current
        const alignedDelta = normAngle(bStart - pocketWorldEnd)
        p.reduced = true
        p.reducedDuration = 0.65
        p.reducedWheelStart = wStart
        p.reducedWheelEnd = wEnd
        p.reducedBallStart = bStart
        p.reducedBallEnd = bStart - alignedDelta - Math.PI * 4
        p.reducedWinIdx = winIdx
        ballRadiusFracRef.current = GEO.ballRestR
        ballZRef.current = 0
        return
      }

      // Authentic launch conditions — winning pocket emerges naturally from physics
      p.reduced = false
      p.wheelVel = 5.0 + Math.random() * 1.3
      p.ballVel = -(13.5 + Math.random() * 2.5)
      p.ballR = GEO.ballTrackR
      p.ballVR = 0
      p.ballZ = 0
      p.ballVZ = 0
      ballRadiusFracRef.current = GEO.ballTrackR
      ballZRef.current = 0
    },
    [bet, balance],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let size = 0
    let dpr = 1
    let sprite: HTMLCanvasElement | null = null
    let spriteDark: boolean | null = null
    let spriteSize = 0
    let accum = 0

    const ensureSprite = (s: number, dark: boolean) => {
      if (!sprite || spriteDark !== dark || Math.abs(spriteSize - s) > 1) {
        sprite = buildWheelSprite(s, dpr, dark)
        spriteDark = dark
        spriteSize = s
      }
      return sprite
    }

    const finalizeSpin = (winIdx: number) => {
      const p = physicsRef.current
      p.active = false
      p.phase = 'idle'
      p.wheelVel = 0
      p.ballVel = 0
      p.ballVR = 0
      p.ballZ = 0
      p.ballVZ = 0
      ballZRef.current = 0
      ballRadiusFracRef.current = GEO.ballRestR
      ballAngleRef.current = wheelAngleRef.current + winIdx * SLICE_RAD
      audioRef.current?.updateRoll(false, 0)

      const winNum = POCKETS[winIdx]
      const winColor = getPocketColor(winNum)
      winPocketIdxRef.current = winIdx
      setLandedNum(winNum)
      setLandedColor(winColor)
      setSettleSeq((s) => s + 1)
      setWheelPulse(true)
      setSpinning(false)

      setHistory((prev) => [
        { id: idRef.current++, num: winNum, color: winColor },
        ...prev.slice(0, 6),
      ])

      const wager = currentBetRef.current
      if (wager) {
        const won = winColor === wager.color
        const payout = won ? wager.amount * 2 : 0
        const delta = won ? wager.amount : -wager.amount
        if (payout > 0) setBalance((prev) => prev + payout)
        hasSpunRef.current = true
        winGlowRef.current = 1
        setLastOutcome({ id: idRef.current++, won, delta, color: winColor })
        if (soundRef.current) audioRef.current?.result(won)
        onSpinEndRef.current?.({
          number: winNum,
          color: winColor,
          betColor: wager.color,
          won,
          payout,
        })
      }
    }

    const stepPhysics = (dt: number) => {
      const p = physicsRef.current
      const sfx = soundRef.current
      p.elapsed += dt
      p.deflectorCd = Math.max(0, p.deflectorCd - dt)
      p.fretCd = Math.max(0, p.fretCd - dt)

      // 1. Heavy flywheel rotor deceleration
      if (p.wheelVel > 0) {
        const drag = p.lockedPocketIdx >= 0 ? 1.45 : 0.25
        const coulomb = p.lockedPocketIdx >= 0 ? 1.15 : 0.34
        p.wheelVel = Math.max(0, p.wheelVel * Math.exp(-drag * dt) - coulomb * dt)
        wheelAngleRef.current += p.wheelVel * dt
      }

      // 2. Ball riding cleanly inside its winning pocket while rotor finishes coasting
      if (p.lockedPocketIdx >= 0) {
        p.lockOffset *= Math.exp(-7 * dt)
        p.ballR += (GEO.ballRestR - p.ballR) * Math.min(1, 14 * dt)
        p.ballZ *= Math.exp(-16 * dt)
        ballAngleRef.current = wheelAngleRef.current + p.lockedPocketIdx * SLICE_RAD + p.lockOffset
        ballRadiusFracRef.current = p.ballR
        ballZRef.current = p.ballZ

        if (p.wheelVel < 0.08 || p.elapsed > 6.6) {
          finalizeSpin(p.lockedPocketIdx)
        }
        return
      }

      // 3. Ball dynamics by phase
      if (p.phase === 'track') {
        p.ballVel *= Math.exp(-0.4 * dt)
        p.ballVel += 0.62 * dt
        if (p.ballVel > -0.2) p.ballVel = -0.2
        ballAngleRef.current += p.ballVel * dt
        p.ballR = GEO.ballTrackR
        p.ballVR = 0

        if (p.ballR * p.ballVel * p.ballVel < G_SLOPE) {
          p.phase = 'apron'
          p.ballVR = -0.02
        }
      } else if (p.phase === 'apron') {
        const aR = p.ballR * p.ballVel * p.ballVel - G_SLOPE - 2.35 * p.ballVR
        p.ballVR += aR * dt
        const coriolis = -0.82 * (p.ballVR / Math.max(0.5, p.ballR)) * p.ballVel
        p.ballVel += coriolis * dt
        p.ballVel *= Math.exp(-0.44 * dt)
        p.ballVel += 0.28 * dt * -Math.sign(p.ballVel)

        p.ballR += p.ballVR * dt
        ballAngleRef.current += p.ballVel * dt

        if (p.ballR > GEO.ballTrackR) {
          p.ballR = GEO.ballTrackR
          if (p.ballVR > 0) {
            p.ballVR = -p.ballVR * 0.25
            if (sfx) audioRef.current?.ballTap(clamp(Math.abs(p.ballVR) * 1.4, 0.2, 0.6), 'deflector')
          }
        }

        // Diamond deflector ricochets on concave apron
        if (p.deflectorCd <= 0 && Math.abs(p.ballR - GEO.deflectorR) < 0.03) {
          const bAng = normAngle(ballAngleRef.current)
          for (let d = 0; d < DEFLECTOR_COUNT; d++) {
            if (Math.abs(shortestAngleDiff(bAng, DEFLECTOR_ANGLES[d])) < 0.068) {
              p.deflectorCd = 0.09
              deflectorFlashRef.current[d] = 1
              const impact = clamp(Math.hypot(p.ballVR * 3, p.ballVel * 0.14), 0.3, 1)
              const scatter = Math.random()
              if (scatter < 0.55) {
                p.ballVel *= 0.66 + Math.random() * 0.2
                p.ballVR = -Math.max(0.32, Math.abs(p.ballVR) * 0.85 + 0.16)
              } else if (scatter < 0.88) {
                p.ballVel *= 0.56 + Math.random() * 0.22
                p.ballVR = Math.abs(p.ballVR) * 0.48 + 0.14
              } else {
                p.ballVel = -p.ballVel * (0.16 + Math.random() * 0.14)
                p.ballVR = -0.24
              }
              p.ballVZ = Math.max(p.ballVZ, 0.52 + Math.random() * 0.35)
              if (sfx) audioRef.current?.ballTap(impact, 'deflector')
              break
            }
          }
        }

        if (p.ballZ > 0 || p.ballVZ !== 0) {
          p.ballVZ -= G_Z * dt
          p.ballZ += p.ballVZ * dt
          if (p.ballZ <= 0) {
            p.ballZ = 0
            if (Math.abs(p.ballVZ) > 0.22) {
              p.ballVZ = -p.ballVZ * 0.36
              if (sfx) audioRef.current?.ballTap(clamp(p.ballVZ * 0.7, 0.14, 0.5), 'fret')
            } else {
              p.ballVZ = 0
            }
          }
        }

        if (p.ballR <= GEO.pocketOuter - GEO.ballR * 0.45) {
          p.phase = 'pocket'
          p.ballR = Math.min(p.ballR, GEO.ballPocketMaxR)
          const relVel = p.ballVel - p.wheelVel
          p.ballVel = p.wheelVel + clamp(relVel * 0.86, -9.8, 7.6)
          p.ballVZ = Math.max(p.ballVZ, 0.38)
          if (sfx) audioRef.current?.ballTap(0.58, 'fret')
        }
      } else if (p.phase === 'pocket') {
        const aR = p.ballR * (p.ballVel * p.ballVel) * 0.18 - G_POCKET - 4.0 * p.ballVR
        p.ballVR += aR * dt
        p.ballR += p.ballVR * dt

        if (p.ballR < GEO.ballPocketMinR) {
          p.ballR = GEO.ballPocketMinR
          if (p.ballVR < -0.04) {
            const impact = clamp(Math.abs(p.ballVR) * 1.45, 0.12, 0.85)
            p.ballVR = -p.ballVR * 0.42
            p.ballVZ = Math.max(p.ballVZ, impact * 0.26)
            if (sfx && impact > 0.16) audioRef.current?.ballTap(impact * 0.85, 'pocket')
          } else {
            p.ballVR = 0
          }
        } else if (p.ballR > GEO.ballPocketMaxR) {
          p.ballR = GEO.ballPocketMaxR
          if (p.ballVR > 0.04) {
            const impact = clamp(Math.abs(p.ballVR) * 1.4, 0.12, 0.8)
            p.ballVR = -p.ballVR * 0.36
            p.ballVZ = Math.max(p.ballVZ, impact * 0.2)
            if (sfx && impact > 0.18) audioRef.current?.ballTap(impact * 0.8, 'fret')
          } else {
            p.ballVR = 0
          }
        }

        let relVel = p.ballVel - p.wheelVel
        relVel *= Math.exp((p.pocketCaptures > 0 ? -2.9 : -0.85) * dt)
        p.ballVel = p.wheelVel + relVel
        ballAngleRef.current += p.ballVel * dt

        const relAngle = normAngle(ballAngleRef.current - wheelAngleRef.current + SLICE_RAD / 2)
        const currIdx = Math.floor(relAngle / SLICE_RAD) % POCKET_COUNT
        const localOff = relAngle - currIdx * SLICE_RAD - SLICE_RAD / 2
        const maxOff = Math.max(0.012, SLICE_RAD / 2 - GEO.ballR / Math.max(0.54, p.ballR))

        if (p.fretCd <= 0 && Math.abs(localOff) > maxOff) {
          const hitPositiveWall = localOff > 0
          const movingIntoWall = hitPositiveWall ? relVel > 0 : relVel < 0
          if (movingIntoWall) {
            const absRel = Math.abs(relVel)
            const climbThreshold = FRET_CLIMB_SPEED - Math.min(0.6, p.ballZ * 14)

            if (absRel > climbThreshold && p.pocketCaptures < 2) {
              p.fretCd = 0.025
              relVel *= 0.81
              p.ballVel = p.wheelVel + relVel
              p.ballVZ = Math.max(p.ballVZ, Math.min(0.58, 0.22 + absRel * 0.04))
              p.ballVR += (Math.random() - 0.35) * 0.24
              if (sfx) audioRef.current?.ballTap(clamp(absRel / 7.5, 0.22, 0.88), 'fret')
            } else {
              p.pocketCaptures++
              const clampedOff = hitPositiveWall ? maxOff : -maxOff
              ballAngleRef.current = wheelAngleRef.current + currIdx * SLICE_RAD + clampedOff
              relVel = -relVel * 0.44
              p.ballVel = p.wheelVel + relVel
              p.ballVZ = Math.max(p.ballVZ, clamp(absRel * 0.085, 0.08, 0.3))
              if (sfx && absRel > 0.28) {
                audioRef.current?.ballTap(clamp(absRel / 5.2, 0.16, 0.72), 'pocket')
              }
            }
          }
        }

        if (p.ballZ > 0 || p.ballVZ !== 0) {
          p.ballVZ -= G_Z * dt
          p.ballZ += p.ballVZ * dt
          if (p.ballZ <= 0) {
            p.ballZ = 0
            if (Math.abs(p.ballVZ) > 0.18) {
              p.ballVZ = -p.ballVZ * 0.38
              if (sfx) audioRef.current?.ballTap(clamp(p.ballVZ * 0.65, 0.12, 0.4), 'pocket')
            } else {
              p.ballVZ = 0
            }
          }
        }

        if (
          (Math.abs(relVel) < 0.16 && Math.abs(p.ballVR) < 0.12 && p.ballZ < 0.009) ||
          p.elapsed > 5.8
        ) {
          const finalRel = normAngle(ballAngleRef.current - wheelAngleRef.current + SLICE_RAD / 2)
          const idx = Math.floor(finalRel / SLICE_RAD) % POCKET_COUNT
          p.lockedPocketIdx = idx
          p.lockOffset = clamp(finalRel - idx * SLICE_RAD - SLICE_RAD / 2, -maxOff, maxOff)
          if (sfx) audioRef.current?.ballTap(0.24, 'pocket')
        }
      }

      ballRadiusFracRef.current = p.ballR
      ballZRef.current = p.ballZ
    }

    const drawFrame = (_now: number, dt: number) => {
      const dark = isDarkRef.current
      const sfx = soundRef.current
      const p = physicsRef.current

      let ballSpeedNorm = 0

      if (p.active) {
        if (p.reduced) {
          p.elapsed += dt
          const t = clamp(p.elapsed / p.reducedDuration, 0, 1)
          const eased = 1 - Math.pow(1 - t, 3)
          wheelAngleRef.current = p.reducedWheelStart + (p.reducedWheelEnd - p.reducedWheelStart) * eased
          ballAngleRef.current = p.reducedBallStart + (p.reducedBallEnd - p.reducedBallStart) * eased
          if (t >= 1) finalizeSpin(p.reducedWinIdx)
        } else {
          accum = Math.min(0.05, accum + dt)
          while (accum >= FIXED_DT && p.active) {
            stepPhysics(FIXED_DT)
            accum -= FIXED_DT
          }

          ballSpeedNorm = clamp(Math.abs(p.ballVel) / 14.5, 0, 1)
          if (sfx && (p.phase === 'track' || p.phase === 'apron')) {
            audioRef.current?.updateRoll(true, ballSpeedNorm)
          } else {
            audioRef.current?.updateRoll(false, 0)
          }
        }
      } else {
        audioRef.current?.updateRoll(false, 0)
      }

      for (let i = 0; i < DEFLECTOR_COUNT; i++) {
        deflectorFlashRef.current[i] = Math.max(0, deflectorFlashRef.current[i] - dt * 3.8)
      }
      const winFloor = !p.active && hasSpunRef.current ? 0.44 : 0
      winGlowRef.current = Math.max(winFloor, winGlowRef.current - dt * 0.72)

      if (size <= 0) return

      ctx.clearRect(0, 0, size, size)
      const cx = size / 2
      const cy = size / 2
      const R = size * 0.472

      // 1. Deep multi-layered ambient + directional hardware drop shadow
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy + R * 0.032, R * 0.992, 0, Math.PI * 2)
      ctx.shadowColor = dark ? 'rgba(0,0,0,0.82)' : 'rgba(0,0,0,0.28)'
      ctx.shadowBlur = R * 0.19
      ctx.shadowOffsetY = R * 0.045
      ctx.fillStyle = dark ? '#0e0b0a' : '#d8d8de'
      ctx.fill()
      ctx.restore()

      // 2. Sculpted outer wooden-obsidian / brushed-titanium rim bowl housing
      if (typeof ctx.createConicGradient === 'function') {
        const rimGrad = ctx.createConicGradient(-Math.PI * 0.75, cx, cy)
        if (dark) {
          rimGrad.addColorStop(0, '#3a2c25')
          rimGrad.addColorStop(0.18, '#1a1412')
          rimGrad.addColorStop(0.35, '#2b201b')
          rimGrad.addColorStop(0.55, '#0c0a09')
          rimGrad.addColorStop(0.76, '#261b17')
          rimGrad.addColorStop(0.9, '#120e0c')
          rimGrad.addColorStop(1, '#3a2c25')
        } else {
          rimGrad.addColorStop(0, '#f3f2ef')
          rimGrad.addColorStop(0.18, '#c7c4be')
          rimGrad.addColorStop(0.35, '#eae8e2')
          rimGrad.addColorStop(0.55, '#a8a59e')
          rimGrad.addColorStop(0.76, '#dedbd4')
          rimGrad.addColorStop(0.9, '#bab7b0')
          rimGrad.addColorStop(1, '#f3f2ef')
        }
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fillStyle = rimGrad
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fillStyle = dark ? '#1b1411' : '#d4d2cc'
        ctx.fill()
      }

      // Outer specular bevel lip
      ctx.beginPath()
      ctx.arc(cx, cy, R - 0.85, 0, Math.PI * 2)
      ctx.strokeStyle = dark ? 'rgba(255,235,205,0.16)' : 'rgba(255,255,255,0.85)'
      ctx.lineWidth = 1.25
      ctx.stroke()

      // 3. Deep concave ball runway bowl & sloped apron
      const trackOuter = R * GEO.trackOuter
      const numOuter = R * GEO.numberOuter

      const bowlGrad = ctx.createRadialGradient(cx, cy, numOuter, cx, cy, trackOuter)
      if (dark) {
        bowlGrad.addColorStop(0, '#070606')
        bowlGrad.addColorStop(0.24, '#1b1512')
        bowlGrad.addColorStop(0.58, '#0c0a09')
        bowlGrad.addColorStop(0.86, '#1a1411')
        bowlGrad.addColorStop(1, '#070606')
      } else {
        bowlGrad.addColorStop(0, '#6e6a63')
        bowlGrad.addColorStop(0.26, '#aba69e')
        bowlGrad.addColorStop(0.62, '#8b867e')
        bowlGrad.addColorStop(0.88, '#c0bbb2')
        bowlGrad.addColorStop(1, '#757169')
      }
      ctx.beginPath()
      ctx.arc(cx, cy, trackOuter, 0, Math.PI * 2)
      ctx.fillStyle = bowlGrad
      ctx.fill()

      // Subtle lathe-turned track lip grooves
      const grooves = [0.916, GEO.apronOuter, 0.822]
      for (let g = 0; g < grooves.length; g++) {
        ctx.beginPath()
        ctx.arc(cx, cy, R * grooves[g], 0, Math.PI * 2)
        ctx.strokeStyle =
          g === 1
            ? dark
              ? 'rgba(232,206,154,0.22)'
              : 'rgba(255,248,230,0.48)'
            : dark
              ? 'rgba(255,255,255,0.05)'
              : 'rgba(0,0,0,0.12)'
        ctx.lineWidth = g === 1 ? 0.95 : 0.65
        ctx.stroke()
      }

      // 4. Eight sculpted chamfered brass/bronze diamond deflectors on the sloped apron
      const dR = R * GEO.deflectorR
      const dLen = Math.max(5.0, R * 0.036)
      const dWid = Math.max(2.9, R * 0.02)
      for (let i = 0; i < DEFLECTOR_COUNT; i++) {
        const a = DEFLECTOR_ANGLES[i]
        const flash = deflectorFlashRef.current[i]
        ctx.save()
        ctx.translate(cx + Math.cos(a) * dR, cy + Math.sin(a) * dR)
        ctx.rotate(a + Math.PI / 2)

        // Contact shadow cast onto concave apron
        ctx.beginPath()
        ctx.moveTo(0, -dLen * 0.66 + 1.4)
        ctx.lineTo(dWid * 0.94 + 1.1, 1.4)
        ctx.lineTo(0, dLen * 0.66 + 1.4)
        ctx.lineTo(-dWid * 0.94 + 1.1, 1.4)
        ctx.closePath()
        ctx.fillStyle = 'rgba(0,0,0,0.5)'
        ctx.fill()

        // Base brushed-bronze diamond
        ctx.beginPath()
        ctx.moveTo(0, -dLen * 0.66)
        ctx.lineTo(dWid * 0.9, 0)
        ctx.lineTo(0, dLen * 0.66)
        ctx.lineTo(-dWid * 0.9, 0)
        ctx.closePath()
        ctx.fillStyle =
          flash > 0.05
            ? `rgba(255,248,225,${0.86 + flash * 0.14})`
            : dark
              ? '#c5a86d'
              : '#9a7f48'
        ctx.fill()

        // Bright upper-left facet
        ctx.beginPath()
        ctx.moveTo(0, -dLen * 0.66)
        ctx.lineTo(0, 0)
        ctx.lineTo(-dWid * 0.9, 0)
        ctx.closePath()
        ctx.fillStyle = 'rgba(255,247,220,0.52)'
        ctx.fill()

        // Deep lower-right facet
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(dWid * 0.9, 0)
        ctx.lineTo(0, dLen * 0.66)
        ctx.closePath()
        ctx.fillStyle = 'rgba(38,26,10,0.42)'
        ctx.fill()

        ctx.restore()
      }

      // 5. Rotating wheelhead sprite (number ring, deep pockets, brass frets & rings, radial steel cone)
      const disc = ensureSprite(size, dark)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(wheelAngleRef.current)
      ctx.drawImage(disc, -size / 2, -size / 2, size, size)

      // Subtle winning pocket luminous glow rim when settled
      if (!p.active && winGlowRef.current > 0.02) {
        const i = winPocketIdxRef.current
        const a0 = i * SLICE_RAD - SLICE_RAD / 2
        const a1 = a0 + SLICE_RAD
        const g = winGlowRef.current
        ctx.beginPath()
        ctx.arc(0, 0, R * GEO.numberOuter, a0, a1)
        ctx.arc(0, 0, R * GEO.pocketInner, a1, a0, true)
        ctx.closePath()
        ctx.fillStyle = `rgba(255,248,225,${g * 0.16})`
        ctx.fill()
        ctx.strokeStyle = `rgba(255,244,210,${g * 0.9})`
        ctx.lineWidth = 1.65
        ctx.stroke()
      }
      ctx.restore()

      // 6. Sculpted 3D 4-arm champagne-brass turret cross (world-space shadows stay fixed!)
      drawTurretCross(ctx, cx, cy, R * GEO.coneR, wheelAngleRef.current)

      // 7. World-space fixed directional studio lighting (locks light to 10:30 o'clock for real depth)
      ctx.save()
      const studioGrad = ctx.createRadialGradient(
        cx - R * 0.34,
        cy - R * 0.38,
        R * 0.04,
        cx,
        cy,
        R * 0.96,
      )
      studioGrad.addColorStop(0, 'rgba(255,250,238,0.14)')
      studioGrad.addColorStop(0.45, 'rgba(255,250,238,0.0)')
      studioGrad.addColorStop(0.78, 'rgba(0,0,0,0.08)')
      studioGrad.addColorStop(1, dark ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.14)')
      ctx.beginPath()
      ctx.arc(cx, cy, trackOuter, 0, Math.PI * 2)
      ctx.fillStyle = studioGrad
      ctx.fill()
      ctx.restore()

      // 8. Luminous pearl-ivory ceramic roulette ball (NO trail line, crisp dynamic 3D cast shadow)
      const z = ballZRef.current
      const bR = R * ballRadiusFracRef.current
      const bx = cx + Math.cos(ballAngleRef.current) * bR
      const by = cy + Math.sin(ballAngleRef.current) * bR
      const ballSz = Math.max(4.4, R * GEO.ballR * (1 + z * 2.15))
      const shOffset = 1.6 + z * R * 0.16

      // Grounded directional shadow offset toward 4:30 o'clock
      ctx.beginPath()
      ctx.arc(
        bx + shOffset * 0.58,
        by + shOffset,
        ballSz * (1.06 - Math.min(0.18, z * 1.4)),
        0,
        Math.PI * 2,
      )
      ctx.fillStyle = `rgba(0,0,0,${Math.max(0.2, 0.54 - z * 1.8)})`
      ctx.fill()

      // Pearl-ivory spherical body shading
      const bGrad = ctx.createRadialGradient(
        bx - ballSz * 0.34,
        by - ballSz * 0.34,
        0.25,
        bx,
        by,
        ballSz,
      )
      bGrad.addColorStop(0, '#ffffff')
      bGrad.addColorStop(0.46, '#f2efe7')
      bGrad.addColorStop(0.78, '#bdb7aa')
      bGrad.addColorStop(1, '#6f695e')
      ctx.beginPath()
      ctx.arc(bx, by, ballSz, 0, Math.PI * 2)
      ctx.fillStyle = bGrad
      ctx.fill()

      // Crisp specular highlight dot
      ctx.beginPath()
      ctx.arc(bx - ballSz * 0.3, by - ballSz * 0.3, Math.max(1.0, ballSz * 0.22), 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.95)'
      ctx.fill()
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      if (rect.width <= 0) return
      size = Math.min(rect.width, rect.height || rect.width)
      dpr = Math.min(2.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawFrame(performance.now(), 0.016)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    let rafId = 0
    let lastNow = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now
      drawFrame(now, dt)
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [])

  const cycleBet = () => {
    if (spinning) return
    const idx = BET_STEPS.indexOf(bet as (typeof BET_STEPS)[number])
    setBet(BET_STEPS[(idx + 1) % BET_STEPS.length])
  }

  const refill = () => {
    setBalance(defaultBalance)
    setLastOutcome(null)
    setActiveBetColor(null)
  }

  const outOfFunds = balance < 1 && !spinning
  const currentWager = Math.min(bet, Math.max(1, balance))

  return (
    <div
      className={cn(
        FONT_STACK,
        'relative flex w-full flex-col items-center rounded-[28px] border border-zinc-200/80 bg-white px-6 py-7 text-zinc-900 select-none sm:px-9 sm:py-8 dark:border-white/[0.08] dark:bg-[#111113] dark:text-zinc-100',
        compact ? 'max-w-[392px]' : 'max-w-[468px]',
        className,
      )}
    >
      {/* Top Apple Header: Balance & Bet on Left · Cubic Pixelated Rubik Display on Right */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="text-[22px] leading-none font-semibold tracking-tight text-zinc-950 dark:text-white">
              <RollingValue value={`$${formatMoney(balance)}`} />
            </span>

            <AnimatePresence mode="popLayout">
              {lastOutcome && (
                <motion.span
                  key={lastOutcome.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.88 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  className={cn(
                    'rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
                    lastOutcome.won
                      ? 'bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/25 dark:bg-emerald-500/16 dark:text-emerald-300 dark:ring-emerald-400/25'
                      : 'bg-zinc-200/70 text-zinc-700 ring-1 ring-zinc-300/70 dark:bg-white/[0.08] dark:text-zinc-300 dark:ring-white/[0.12]',
                  )}
                >
                  {lastOutcome.won
                    ? `+$${formatMoney(lastOutcome.delta)}`
                    : `-$${formatMoney(Math.abs(lastOutcome.delta))}`}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={spinning || reduced ? undefined : { y: -1, scale: 1.03 }}
              whileTap={spinning || reduced ? undefined : { scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 520, damping: 26 }}
              onClick={cycleBet}
              disabled={spinning}
              title="Change bet"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-gradient-to-b from-white to-zinc-100 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] tabular-nums transition-colors hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-default disabled:opacity-55 dark:border-white/[0.14] dark:from-white/[0.11] dark:to-white/[0.06] dark:text-zinc-100 dark:shadow-[0_1px_3px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.16)] dark:hover:border-white/25 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
            >
              <RollingValue value={`$${currentWager}`} />
            </motion.button>

            {/* Animated last 6 outcome dots */}
            <div className="flex items-center gap-1.5">
              <AnimatePresence initial={false}>
                {history.slice(0, 6).map((dot, idx) => (
                  <motion.span
                    key={dot.id}
                    layout
                    initial={reduced ? { opacity: 0 } : { scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    whileHover={reduced ? undefined : { scale: 1.38 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                    title={String(dot.num)}
                    className={cn(
                      'h-2.5 w-2.5 rounded-full transition-shadow',
                      dot.color === 'red'
                        ? 'bg-gradient-to-br from-[#ef534c] to-[#c02620]'
                        : dot.color === 'green'
                          ? 'bg-gradient-to-br from-[#22c55e] to-[#15803d]'
                          : 'bg-gradient-to-br from-zinc-700 to-zinc-950 ring-1 ring-zinc-300 dark:ring-white/30',
                      idx === 0 && 'ring-2 ring-zinc-400/50 ring-offset-1 ring-offset-white dark:ring-white/35 dark:ring-offset-[#111113]',
                    )}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Cubic Pixelated Rubik Result Display — sits cleanly beside the money, above the wheel */}
        <RubikPixelDisplay
          number={landedNum}
          color={landedColor}
          spinning={spinning}
          reduced={reduced}
          compact={compact}
          settleSeq={settleSeq}
        />
      </motion.div>

      {/* Hero Deep-3D European Roulette Wheel — 100% open & unobstructed */}
      <motion.div
        ref={wrapRef}
        animate={!reduced && wheelPulse ? { scale: [1, 1.011, 1] } : { scale: 1 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => setWheelPulse(false)}
        className={cn(
          'relative my-6 flex w-full items-center justify-center',
          compact ? 'h-[278px] max-w-[278px]' : 'h-[336px] max-w-[336px] sm:h-[356px] sm:max-w-[356px]',
        )}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </motion.div>

      {/* Lively Tactile Apple Action Pills: Black · Red · Sound */}
      <div className="flex w-full items-center gap-2.5">
        {outOfFunds ? (
          <motion.button
            type="button"
            whileHover={reduced ? undefined : { y: -1.5, scale: 1.01 }}
            whileTap={reduced ? undefined : { y: 1.5, scale: 0.965 }}
            transition={{ type: 'spring', stiffness: 480, damping: 26 }}
            onClick={refill}
            className="group relative inline-flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[18px] bg-zinc-900 px-6 text-[14px] font-semibold text-white shadow-[0_10px_22px_-10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.24)] transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:shadow-[0_10px_24px_-10px_rgba(255,255,255,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] dark:hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70"
          >
            <RotateCcw className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" />
            Refill ${formatMoney(defaultBalance)}
          </motion.button>
        ) : (
          <>
            {/* Black Tactile Obsidian Keycap */}
            <motion.button
              type="button"
              whileHover={spinning || reduced ? undefined : { y: -1.5, scale: 1.012 }}
              whileTap={spinning || reduced ? undefined : { y: 1.5, scale: 0.962 }}
              animate={{
                opacity: spinning && activeBetColor !== 'black' ? 0.42 : 1,
                scale: spinning && activeBetColor !== 'black' ? 0.985 : 1,
              }}
              transition={{ type: 'spring', stiffness: 460, damping: 26 }}
              disabled={spinning}
              onClick={() => triggerSpin('black')}
              className={cn('group relative flex h-[52px] flex-1 cursor-pointer items-center justify-between overflow-hidden rounded-[18px] border px-4 text-[14.5px] font-semibold tracking-tight text-white disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                'border-white/[0.18] bg-gradient-to-b from-[#3d3d46] via-[#232329] to-[#141418]',
                'shadow-[0_10px_22px_-8px_rgba(0,0,0,0.58),0_2px_4px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1.5px_0_rgba(0,0,0,0.52)]',
                'transition-[border-color,box-shadow] duration-200 hover:border-white/35 hover:shadow-[0_14px_26px_-8px_rgba(0,0,0,0.68),0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.38)]',
                spinning && activeBetColor === 'black' && 'border-white/45 ring-1 ring-white/25',
              )}
            >
              {/* Glossy top curvature highlight */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/[0.14] to-transparent" />

              {/* Specular sheen sweep on hover */}
              {!reduced && (
                <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-white/22 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-[130%] group-hover:opacity-100" />
              )}

              {/* Active spin living pulse */}
              {spinning && activeBetColor === 'black' && !reduced && (
                <motion.span
                  animate={{ x: ['-100%', '220%'] }}
                  transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
              )}

              <span className="relative flex items-center gap-2.5">
                <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#52525d] via-[#1b1b20] to-[#08080a] shadow-[0_1.5px_3px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.36)] ring-1 ring-white/25">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full bg-white/80 transition-transform duration-200',
                      spinning && activeBetColor === 'black'
                        ? 'animate-pulse scale-110 bg-white'
                        : 'group-hover:scale-125',
                    )}
                  />
                </span>
                <span>Black</span>
              </span>

              <span className="relative rounded-lg border border-white/[0.14] bg-white/[0.1] px-2 py-0.5 font-mono text-[11px] font-semibold text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] tabular-nums">
                2×
              </span>
            </motion.button>

            {/* Red Tactile Ruby Keycap */}
            <motion.button
              type="button"
              whileHover={spinning || reduced ? undefined : { y: -1.5, scale: 1.012 }}
              whileTap={spinning || reduced ? undefined : { y: 1.5, scale: 0.962 }}
              animate={{
                opacity: spinning && activeBetColor !== 'red' ? 0.42 : 1,
                scale: spinning && activeBetColor !== 'red' ? 0.985 : 1,
              }}
              transition={{ type: 'spring', stiffness: 460, damping: 26 }}
              disabled={spinning}
              onClick={() => triggerSpin('red')}
              className={cn('group relative flex h-[52px] flex-1 cursor-pointer items-center justify-between overflow-hidden rounded-[18px] border px-4 text-[14.5px] font-semibold tracking-tight text-white disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
                'border-white/[0.24] bg-gradient-to-b from-[#f2524a] via-[#dc322b] to-[#aa1d18]',
                'shadow-[0_10px_24px_-8px_rgba(220,50,43,0.62),0_2px_4px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.42),inset_0_-1.5px_0_rgba(88,12,10,0.48)]',
                'transition-[border-color,box-shadow] duration-200 hover:border-white/40 hover:shadow-[0_14px_28px_-8px_rgba(232,62,55,0.72),0_0_0_1px_rgba(255,180,175,0.18),inset_0_1px_0_rgba(255,255,255,0.5)]',
                spinning && activeBetColor === 'red' && 'border-white/55 ring-1 ring-white/35',
              )}
            >
              {/* Glossy top curvature highlight */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/[0.22] to-transparent" />

              {/* Specular sheen sweep on hover */}
              {!reduced && (
                <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-white/28 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-[130%] group-hover:opacity-100" />
              )}

              {/* Active spin living pulse */}
              {spinning && activeBetColor === 'red' && !reduced && (
                <motion.span
                  animate={{ x: ['-100%', '220%'] }}
                  transition={{ repeat: Infinity, duration: 1.35, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-24 bg-gradient-to-r from-transparent via-white/26 to-transparent"
                />
              )}

              <span className="relative flex items-center gap-2.5">
                <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#ff8f89] via-[#e0332b] to-[#7f1310] shadow-[0_1.5px_3px_rgba(88,12,10,0.45),inset_0_1px_1px_rgba(255,255,255,0.62)] ring-1 ring-white/35">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full bg-white transition-transform duration-200',
                      spinning && activeBetColor === 'red'
                        ? 'animate-pulse scale-110'
                        : 'group-hover:scale-125',
                    )}
                  />
                </span>
                <span>Red</span>
              </span>

              <span className="relative rounded-lg border border-white/[0.22] bg-white/[0.16] px-2 py-0.5 font-mono text-[11px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] tabular-nums">
                2×
              </span>
            </motion.button>
          </>
        )}

        {/* Tactile Hardware Sound Keycap */}
        <motion.button
          type="button"
          whileHover={reduced ? undefined : { y: -1.5, scale: 1.04 }}
          whileTap={reduced ? undefined : { y: 1, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          onClick={() => setSound((v) => !v)}
          aria-label={sound ? 'Mute sound' : 'Unmute sound'}
          title={sound ? 'Mute' : 'Sound'}
          className={cn('relative flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-[18px] border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70',
            sound
              ? 'border-zinc-300 bg-gradient-to-b from-white to-zinc-100 text-zinc-950 shadow-[0_8px_18px_-8px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-white/25 dark:from-white/[0.16] dark:to-white/[0.08] dark:text-white dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.24)]'
              : 'border-zinc-200 bg-gradient-to-b from-zinc-50 to-zinc-100/80 text-zinc-500 shadow-[0_4px_12px_-6px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.1] dark:from-white/[0.07] dark:to-white/[0.03] dark:text-zinc-400 dark:shadow-[0_4px_12px_-6px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)] dark:hover:border-white/20 dark:hover:text-white',
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={sound ? 'snd-on' : 'snd-off'}
              initial={reduced ? { opacity: 0 } : { scale: 0.65, rotate: -14, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { scale: 0.65, rotate: 14, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 540, damping: 28 }}
              className="flex items-center justify-center"
            >
              {sound ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
            </motion.span>
          </AnimatePresence>
          {sound && (
            <motion.span
              layoutId="roulette-sound-dot"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute bottom-[7px] h-1 w-1 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"
            />
          )}
        </motion.button>
      </div>
    </div>
  )
}

export default MinimalRouletteWheel

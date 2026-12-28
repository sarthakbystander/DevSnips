import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { AudioLines, Check, Circle, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react'
import UseAnimations from 'react-useanimations'
import lock from 'react-useanimations/lib/lock'
import visibility3 from 'react-useanimations/lib/visibility3'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * DevSnips Taste — Direction Sheet
 * - Direction: Technical + quiet Apple-minimal restraint (single cohesive stance)
 * - Type: System grotesk (medium/semibold) + tabular mono for score readout (0/4–4/4)
 * - Spacing: 4px base scale (4, 8, 12, 16, 20, 24) — zero off-scale spacing
 * - Radii: 2 tokens only — rounded-full (pills/controls) and rounded-xl (containers)
 * - Shadow: 1 layered hairline-glass elevation recipe reused across raised surfaces
 * - Palette: Neutral zinc ink/glass; WCAG AA (>=4.5:1) semantic rose/amber/sky/emerald
 * - Single Flourish: Sliding lock puck (blue on Good) → soft green wash + gold sparkles (Strong)
 */

export interface PasswordStrengthRefinedProps {
  className?: string
  showSettings?: boolean
}

const APPLE_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 32,
  mass: 0.9,
}

const BAR_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.8,
}

const APPLE_EASE = [0.32, 0.72, 0, 1] as const
const SPARKLE_EASE = [0.16, 1, 0.3, 1] as const

// Symmetric pill geometry (padding-box coordinates relative to left-1 = 4px)
const PUCK_SIZE = 28
const PUCK_LABEL_GAP = 8
const LABEL_OUTER_OFFSET = 8 // 4px pad + 8px = 12px visual edge margin
const LABEL_UNLOCKED_X = PUCK_SIZE + PUCK_LABEL_GAP // 36px -> 40px from border

// Single hairline-glass elevation recipe (light & dark)
const GLASS_SURFACE =
  'backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_4px_14px_-6px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_-12px_rgba(0,0,0,0.6)]'

// Curated gold sparkle burst when upgrading to Strong (4/4)
const SPARKLES = [
  { id: 's1', x: -16, y: -16, size: 9, delay: 0, rot: 28, color: 'text-amber-500 dark:text-amber-300', kind: 'star' },
  { id: 's2', x: 16, y: -18, size: 8, delay: 0.03, rot: -22, color: 'text-yellow-500 dark:text-yellow-300', kind: 'star' },
  { id: 's3', x: 24, y: 0, size: 7, delay: 0.05, rot: 40, color: 'text-amber-600 dark:text-amber-400', kind: 'star' },
  { id: 's4', x: 12, y: 18, size: 6, delay: 0.06, rot: -35, color: 'text-amber-500 dark:text-amber-400', kind: 'star' },
  { id: 's5', x: -18, y: 14, size: 7, delay: 0.04, rot: 18, color: 'text-yellow-500 dark:text-yellow-300', kind: 'star' },
  { id: 'd1', x: 0, y: -24, size: 4, delay: 0.02, rot: 0, color: 'bg-amber-500 dark:bg-amber-300', kind: 'dot' },
  { id: 'd2', x: -24, y: -2, size: 4, delay: 0.07, rot: 0, color: 'bg-yellow-500 dark:bg-yellow-300', kind: 'dot' },
] as const

const PASSWORD_PATTERN = '(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}'

type SoundPackId = 'cozy' | 'macbook' | 'ios' | 'creamy' | 'typewriter'
type KeyKind = 'normal' | 'space' | 'delete'

const SOUND_PACKS: { id: SoundPackId; label: string; hasUpstroke: boolean; sampled?: boolean }[] = [
  { id: 'cozy', label: 'Cozy ASMR', hasUpstroke: false, sampled: true },
  { id: 'macbook', label: 'MacBook', hasUpstroke: true },
  { id: 'ios', label: 'iOS', hasUpstroke: false },
  { id: 'creamy', label: 'Creamy', hasUpstroke: true },
  { id: 'typewriter', label: 'Type', hasUpstroke: true },
]

// MechVibes v2 "Cozy ASMR White" sprite sheet (public/sounds/cozy-asmr-white.ogg)
const _cozyBaseUrl =
  typeof import.meta !== 'undefined' && (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL
    ? (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env!.BASE_URL!
    : '/'
const COZY_SPRITE_URL = `${_cozyBaseUrl}sounds/cozy-asmr-white.ogg`
const COZY_RECOMMENDED_VOLUME = 1
const COZY_ALPHA_SLICE_START = 6

const COZY_SLICES: readonly (readonly [number, number])[] = [
  [30, 128], [173, 271], [315.9, 413.9], [458.9, 556.9],
  [601.9, 699.9], [744.9, 842.8], [887.8, 985.8], [1030.8, 1128.8],
  [1173.8, 1271.7], [1316.7, 1414.7], [1459.7, 1557.7], [1602.7, 1700.7],
  [1745.6, 1843.6], [1888.6, 1986.6], [2031.6, 2129.6], [2174.6, 2272.5],
  [2317.5, 2415.5], [2460.5, 2558.5], [2603.5, 2701.5], [2746.4, 2844.4],
  [2889.4, 2987.4], [3032.4, 3130.4], [3175.4, 3273.3], [3318.3, 3416.3],
]

// Exact KeyboardEvent.code → slice index mapping from MechVibes config.json
const COZY_CODE_INDEX: Record<string, number> = {
  AltLeft: 4, AltRight: 5, ArrowDown: 23, ArrowLeft: 22, ArrowRight: 6,
  ArrowUp: 21, Backquote: 6, Backslash: 11, Backspace: 2, BracketLeft: 9,
  BracketRight: 10, CapsLock: 5, Comma: 14, ContextMenu: 4, ControlLeft: 2,
  ControlRight: 3, Delete: 18, Digit0: 23, Digit1: 14, Digit2: 15,
  Digit3: 16, Digit4: 17, Digit5: 18, Digit6: 19, Digit7: 20,
  Digit8: 21, Digit9: 22, End: 19, Enter: 1, Equal: 8,
  Escape: 17, F1: 18, F10: 9, F11: 10, F12: 11,
  F2: 19, F3: 20, F4: 21, F5: 22, F6: 23,
  F7: 6, F8: 7, F9: 8, Home: 16, Insert: 15,
  KeyA: 16, KeyB: 11, KeyC: 9, KeyD: 18, KeyE: 8,
  KeyF: 19, KeyG: 20, KeyH: 21, KeyI: 13, KeyJ: 22,
  KeyK: 23, KeyL: 6, KeyM: 13, KeyN: 12, KeyO: 14,
  KeyP: 15, KeyQ: 6, KeyR: 9, KeyS: 17, KeyT: 10,
  KeyU: 12, KeyV: 10, KeyW: 7, KeyX: 8, KeyY: 11,
  KeyZ: 7, MetaLeft: 2, MetaRight: 3, Minus: 7, NumLock: 7,
  Numpad0: 21, Numpad1: 18, Numpad2: 19, Numpad3: 20, Numpad4: 15,
  Numpad5: 16, Numpad6: 17, Numpad7: 11, Numpad8: 12, Numpad9: 13,
  NumpadAdd: 14, NumpadDecimal: 22, NumpadDivide: 8, NumpadEnter: 1, NumpadMultiply: 9,
  NumpadSubtract: 10, PageDown: 20, PageUp: 17, Pause: 14, Period: 15,
  PrintScreen: 12, Quote: 13, ScrollLock: 13, Semicolon: 12, ShiftLeft: 2,
  ShiftRight: 3, Slash: 16, Space: 0, Tab: 4,
}

let cozyRawBytesPromise: Promise<ArrayBuffer> | null = null
const cozyBufferCache = new WeakMap<AudioContext, AudioBuffer>()
const cozyDecodePromises = new WeakMap<AudioContext, Promise<AudioBuffer | null>>()
const cozyDecodeFailed = new WeakSet<AudioContext>()

function fetchCozyRawBytes(): Promise<ArrayBuffer> {
  if (!cozyRawBytesPromise) {
    cozyRawBytesPromise = fetch(COZY_SPRITE_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch ${COZY_SPRITE_URL}: ${res.status}`)
        return res.arrayBuffer()
      })
      .catch((err) => {
        cozyRawBytesPromise = null
        throw err
      })
  }
  return cozyRawBytesPromise
}

function loadCozyBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (ctx.state === 'closed') return Promise.resolve(null)
  const cached = cozyBufferCache.get(ctx)
  if (cached) return Promise.resolve(cached)
  if (cozyDecodeFailed.has(ctx)) return Promise.resolve(null)

  const pending = cozyDecodePromises.get(ctx)
  if (pending) return pending

  const promise = fetchCozyRawBytes()
    // Copy buffer so decodeAudioData can safely detach without breaking other AudioContexts
    .then((bytes) => ctx.decodeAudioData(bytes.slice(0)))
    .then((decoded) => {
      cozyBufferCache.set(ctx, decoded)
      return decoded
    })
    .catch(() => {
      cozyDecodeFailed.add(ctx)
      return null
    })
    .finally(() => {
      cozyDecodePromises.delete(ctx)
    })

  cozyDecodePromises.set(ctx, promise)
  return promise
}

function resolveCozySlice(kind: KeyKind, code?: string): readonly [number, number] {
  if (code && Object.hasOwn(COZY_CODE_INDEX, code)) {
    return COZY_SLICES[COZY_CODE_INDEX[code]] ?? COZY_SLICES[COZY_ALPHA_SLICE_START]
  }
  if (kind === 'space') return COZY_SLICES[0]
  if (kind === 'delete') return COZY_SLICES[2]
  const alphaCount = COZY_SLICES.length - COZY_ALPHA_SLICE_START
  return COZY_SLICES[COZY_ALPHA_SLICE_START + Math.floor(Math.random() * alphaCount)]
}

function playCozySlice(
  ctx: AudioContext,
  buffer: AudioBuffer,
  kind: KeyKind,
  volume: number,
  delay = 0,
  code?: string,
) {
  if (ctx.state === 'closed') return
  const [startMs, endMs] = resolveCozySlice(kind, code)
  const offsetSec = Math.max(0, Math.min(buffer.duration - 0.01, startMs / 1000))
  const durationSec = Math.max(0.01, Math.min(buffer.duration - offsetSec, (endMs - startMs) / 1000))
  // Matches MechVibes config.json options.random_pitch = true (±4% organic variance)
  const rate = 0.96 + Math.random() * 0.08
  const playedSec = durationSec / rate

  const t0 = ctx.currentTime + delay
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.setValueAtTime(rate, t0)

  const gain = ctx.createGain()
  const peak = Math.max(0.0001, volume * COZY_RECOMMENDED_VOLUME)
  const fadeInSec = Math.min(0.001, playedSec * 0.15)
  const fadeOutSec = Math.min(0.008, playedSec * 0.35)

  // Micro-envelope prevents boundary clicks while keeping the recorded transient crisp
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.linearRampToValueAtTime(peak, t0 + fadeInSec)
  gain.gain.setValueAtTime(peak, Math.max(t0 + fadeInSec, t0 + playedSec - fadeOutSec))
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + playedSec)

  src.connect(gain)
  gain.connect(ctx.destination)
  src.start(t0, offsetSec, durationSec)
  src.stop(t0 + playedSec + 0.01)
}

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Tab',
  'Escape',
  'Enter',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Insert',
  'NumLock',
  'ScrollLock',
  'Pause',
  'ContextMenu',
  'Unidentified',
])

const impulseCache = new WeakMap<AudioContext, AudioBuffer>()

// Ultra-dry exponential impulse noise (no long hiss tail, mimics real physical contact)
function getImpulseBuffer(ctx: AudioContext): AudioBuffer {
  const cached = impulseCache.get(ctx)
  if (cached) return cached
  const length = Math.floor(ctx.sampleRate * 0.048)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    const t = i / length
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 4.2)
  }
  impulseCache.set(ctx, buffer)
  return buffer
}

// Physical resonant noise burst (fixed-frequency chassis/keycap mode — zero synth pitch sweeps)
function playBurst(
  ctx: AudioContext,
  freq: number,
  q: number,
  duration: number,
  peakGain: number,
  delay = 0,
  filterType: BiquadFilterType = 'bandpass',
) {
  const t0 = ctx.currentTime + delay
  const src = ctx.createBufferSource()
  src.buffer = getImpulseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = filterType
  filter.frequency.setValueAtTime(freq, t0)
  filter.Q.setValueAtTime(q, t0)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.0006)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)

  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start(t0)
  src.stop(t0 + duration + 0.008)
}

// Clean static sine bell partial (no frequency sweep — macOS Tink/Glass feel)
function playStaticTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  peakGain: number,
  delay = 0,
) {
  const t0 = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, t0)
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.01)
}

function classifyKey(e: KeyboardEvent<HTMLInputElement>): KeyKind | null {
  if (e.metaKey || e.ctrlKey || e.altKey) return null
  if (IGNORED_KEYS.has(e.key) || /^F\d{1,2}$/.test(e.key)) return null
  if (e.key === ' ') return 'space'
  if (e.key === 'Backspace' || e.key === 'Delete') return 'delete'
  return 'normal'
}

function playKeyStroke(
  ctx: AudioContext,
  pack: SoundPackId,
  phase: 'down' | 'up',
  kind: KeyKind = 'normal',
  volume = 1,
  delay = 0,
  code?: string,
) {
  if (pack === 'cozy') {
    if (phase === 'up') return
    const cached = cozyBufferCache.get(ctx)
    if (cached) {
      playCozySlice(ctx, cached, kind, volume, delay, code)
      return
    }
    if (cozyDecodeFailed.has(ctx)) {
      playKeyStroke(ctx, 'creamy', 'down', kind, volume, delay)
      return
    }
    const requestedAt = performance.now()
    void loadCozyBuffer(ctx).then((decoded) => {
      if (ctx.state === 'closed') return
      if (decoded && performance.now() - requestedAt <= 90) {
        playCozySlice(ctx, decoded, kind, volume, 0, code)
      } else if (!decoded && performance.now() - requestedAt <= 90) {
        playKeyStroke(ctx, 'creamy', 'down', kind, volume, 0)
      }
    })
    return
  }

  // Subtle organic variance per press so fast typing never sounds copy-pasted
  const j = 0.94 + Math.random() * 0.12
  const sizeMul = kind === 'space' ? 0.72 : kind === 'delete' ? 0.84 : 1

  if (phase === 'up') {
    if (pack === 'macbook') {
      playBurst(ctx, 2900 * j, 1.8, 0.006, 0.032 * volume, delay)
      playBurst(ctx, 640 * j, 2.8, 0.009, 0.028 * volume, delay)
    } else if (pack === 'creamy') {
      playBurst(ctx, 2150 * j, 2.0, 0.006, 0.032 * volume, delay)
      playBurst(ctx, 410 * j, 3.2, 0.012, 0.055 * volume, delay)
    } else if (pack === 'typewriter') {
      playBurst(ctx, 3200 * j, 2.4, 0.005, 0.03 * volume, delay)
    }
    return
  }

  if (pack === 'macbook') {
    // Matte aluminum Magic Keyboard scissor switch: dry lip snap + tight chassis modes
    playBurst(ctx, 3600 * j, 1.35, 0.005, 0.088 * volume, delay)
    playBurst(ctx, 860 * sizeMul * j, 2.6, 0.013, 0.115 * volume, delay)
    playBurst(ctx, 275 * sizeMul * j, 3.2, 0.016, 0.145 * volume, delay)
    if (kind === 'space') {
      playBurst(ctx, 185 * j, 3.4, 0.022, 0.085 * volume, delay + 0.004)
    }
    return
  }

  if (pack === 'ios') {
    // Soft dry matte iPhone keyboard "tock" (no metal ringing, no upstroke)
    playBurst(ctx, 1550 * sizeMul * j, 0.9, 0.007, 0.068 * volume, delay, 'lowpass')
    playBurst(ctx, 640 * sizeMul * j, 2.8, 0.01, 0.125 * volume, delay)
    playBurst(ctx, 2400 * j, 1.6, 0.004, 0.044 * volume, delay)
    return
  }

  if (pack === 'creamy') {
    // Deep lubed PBT gasket switch thock
    playBurst(ctx, 195 * sizeMul * j, 3.8, 0.026, 0.22 * volume, delay)
    playBurst(ctx, 480 * sizeMul * j, 3.2, 0.019, 0.145 * volume, delay)
    playBurst(ctx, 1950 * j, 1.8, 0.006, 0.058 * volume, delay)
    return
  }

  // typewriter — crisp damped mechanical strike
  playBurst(ctx, 4100 * j, 1.8, 0.005, 0.075 * volume, delay)
  playBurst(ctx, 1520 * sizeMul * j, 2.2, 0.009, 0.105 * volume, delay)
  playBurst(ctx, 310 * sizeMul * j, 2.6, 0.015, 0.12 * volume, delay)
}

function previewKeyPack(ctx: AudioContext, pack: SoundPackId) {
  if (pack === 'cozy') {
    const cached = cozyBufferCache.get(ctx)
    if (cached) {
      playCozySlice(ctx, cached, 'normal', 1, 0, 'KeyF')
      return
    }
    void loadCozyBuffer(ctx).then((decoded) => {
      if (ctx.state === 'closed') return
      if (decoded) {
        playCozySlice(ctx, decoded, 'normal', 1, 0, 'KeyF')
      } else {
        playKeyStroke(ctx, 'creamy', 'down', 'normal', 1, 0)
      }
    })
    return
  }
  playKeyStroke(ctx, pack, 'down', 'normal', 1, 0)
  if (SOUND_PACKS.find((p) => p.id === pack)?.hasUpstroke) {
    playKeyStroke(ctx, pack, 'up', 'normal', 1, 0.068)
  }
}

function playEyeToggle(ctx: AudioContext, showing: boolean) {
  // Subtle dry tactile micro-tock
  if (showing) {
    playBurst(ctx, 2500, 1.6, 0.005, 0.045)
    playBurst(ctx, 760, 2.6, 0.01, 0.07)
  } else {
    playBurst(ctx, 1700, 1.6, 0.005, 0.036)
    playBurst(ctx, 580, 2.6, 0.009, 0.055)
  }
}

function playRuleTick(ctx: AudioContext, score: number) {
  // Quiet macOS Tink-like pure bell ping (D6 → E6 → G6, zero pitch sweep)
  const notes = [1174.66, 1174.66, 1318.51, 1567.98]
  playStaticTone(ctx, notes[Math.min(score, notes.length - 1)] ?? 1318.51, 0.085, 0.015, 0.018)
}

function playLockLatch(ctx: AudioContext, locking: boolean) {
  if (locking) {
    // Crisp dry physical latch tap (no cartoon boop)
    playBurst(ctx, 2700, 2.0, 0.005, 0.068, 0.01)
    playBurst(ctx, 290, 3.4, 0.014, 0.115, 0.01)
    playBurst(ctx, 1900, 2.4, 0.004, 0.05, 0.038)
  } else {
    playBurst(ctx, 1500, 2.0, 0.005, 0.048, 0.008)
    playBurst(ctx, 340, 2.8, 0.01, 0.068, 0.008)
  }
}

function playStrongChime(ctx: AudioContext) {
  // Serene macOS Glass-inspired static fifth (C6 + soft G6 harmonic)
  playStaticTone(ctx, 1046.5, 0.3, 0.016, 0.025)
  playStaticTone(ctx, 1567.98, 0.34, 0.008, 0.07)
}

function SparkleIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <path d="M6 0.4C6.45 3.65 8.35 5.55 11.6 6C8.35 6.45 6.45 8.35 6 11.6C5.55 8.35 3.65 6.45 0.4 6C3.65 5.55 5.55 3.65 6 0.4Z" />
    </svg>
  )
}

function evaluatePassword(pw: string) {
  const checks = [
    { id: 'len', label: '8+ chars', hint: 'At least 8 characters long', ok: pw.length >= 8 },
    { id: 'num', label: 'Number', hint: 'Include a digit (0–9)', ok: /\d/.test(pw) },
    { id: 'case', label: 'Case', hint: 'Mix uppercase & lowercase', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { id: 'sym', label: 'Symbol', hint: 'Add a symbol (!@#$%…)', ok: /[^a-zA-Z0-9]/.test(pw) },
  ]
  const score = pw.length === 0 ? 0 : checks.filter((c) => c.ok).length

  // All label text tokens meet WCAG AA (>= 4.5:1) in both light and dark modes
  const meta =
    score === 0
      ? {
          label: 'Empty',
          bar: 'bg-zinc-300 dark:bg-zinc-700',
          border: 'border-zinc-900/18 dark:border-white/18',
          text: 'text-zinc-600 dark:text-zinc-400',
        }
      : score === 1
        ? {
            label: 'Weak',
            bar: 'bg-rose-500',
            border: 'border-rose-600/55 dark:border-rose-400/50',
            text: 'text-rose-700 dark:text-rose-400',
          }
        : score === 2
          ? {
              label: 'Fair',
              bar: 'bg-amber-500',
              border: 'border-amber-600/55 dark:border-amber-400/50',
              text: 'text-amber-700 dark:text-amber-400',
            }
          : score === 3
            ? {
                label: 'Good',
                bar: 'bg-sky-500',
                border: 'border-sky-600/55 dark:border-sky-400/50',
                text: 'text-sky-700 dark:text-sky-400',
              }
            : {
                label: 'Strong',
                bar: 'bg-emerald-500',
                border: 'border-emerald-600/55 dark:border-emerald-400/45',
                text: 'text-emerald-700 dark:text-emerald-400',
              }

  return { checks, score, meta }
}

export function PasswordStrengthRefined({
  className,
  showSettings = false,
}: PasswordStrengthRefinedProps) {
  const inputId = useId()
  const rulesId = useId()
  const hintId = useId()

  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [soundPack, setSoundPack] = useState<SoundPackId>('cozy')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showChecks, setShowChecks] = useState(true)
  const [hoveredRuleId, setHoveredRuleId] = useState<string | null>(null)
  const [focusedRuleId, setFocusedRuleId] = useState<string | null>(null)
  const [pinnedRuleId, setPinnedRuleId] = useState<string | null>(null)
  const [celebrateKey, setCelebrateKey] = useState(0)
  const [labelWidth, setLabelWidth] = useState(0)

  const measureRef = useRef<HTMLSpanElement>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const lastKeyDownAtRef = useRef(0)
  const reducedMotion = useReducedMotion()
  const puckControls = useAnimationControls()
  const textRevealControls = useAnimationControls()

  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined') return null
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (Ctor) audioCtxRef.current = new Ctor()
    }
    const ctx = audioCtxRef.current
    if (ctx?.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    if (ctx && soundPack === 'cozy') {
      void loadCozyBuffer(ctx)
    }
    return ctx
  }, [soundPack])

  // Prefetch the 35KB MechVibes sprite sheet once so the first keystroke has zero network wait
  useEffect(() => {
    if (!soundOn || soundPack !== 'cozy' || typeof window === 'undefined') return
    void fetchCozyRawBytes().catch(() => {})
    if (audioCtxRef.current) {
      void loadCozyBuffer(audioCtxRef.current)
    }
  }, [soundOn, soundPack])

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {})
        audioCtxRef.current = null
      }
    }
  }, [])

  const { checks, score, meta } = useMemo(() => evaluatePassword(value), [value])
  const isLocked = score >= 3
  const isStrong = score === 4
  const activeRuleId = hoveredRuleId ?? pinnedRuleId ?? focusedRuleId
  const activeCheck = activeRuleId ? checks.find((c) => c.id === activeRuleId) ?? null : null

  const clearRulesState = () => {
    setHoveredRuleId(null)
    setFocusedRuleId(null)
    setPinnedRuleId(null)
  }

  useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    const measure = () => {
      const next = el.getBoundingClientRect().width
      setLabelWidth((prev) => (Math.abs(prev - next) < 0.01 ? prev : next))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const kind = classifyKey(e)
    if (!kind) return
    lastKeyDownAtRef.current = performance.now()
    if (!soundOn) return
    const ctx = ensureAudio()
    if (ctx) playKeyStroke(ctx, soundPack, 'down', kind, e.repeat ? 0.55 : 1, 0, e.code)
  }

  const handleKeyUp = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!soundOn) return
    const kind = classifyKey(e)
    if (!kind) return
    const ctx = ensureAudio()
    if (ctx) playKeyStroke(ctx, soundPack, 'up', kind, 1, 0, e.code)
  }

  const handleChange = (nextValue: string) => {
    const nextScore = evaluatePassword(nextValue).score
    const nextLocked = nextScore >= 3
    const upgradedToStrong = score < 4 && nextScore === 4

    if (upgradedToStrong) {
      setCelebrateKey((k) => k + 1)
    }

    if (soundOn && nextValue !== value) {
      const ctx = ensureAudio()
      if (ctx) {
        // Fallback tap for virtual keyboards, paste, or autofill without keydown
        if (performance.now() - lastKeyDownAtRef.current > 120) {
          playKeyStroke(ctx, soundPack, 'down', nextValue.length < value.length ? 'delete' : 'normal', 0.9)
        }
        if (upgradedToStrong) {
          if (!isLocked) playLockLatch(ctx, true)
          playStrongChime(ctx)
        } else if (isLocked !== nextLocked) {
          playLockLatch(ctx, nextLocked)
        } else if (nextScore > score) {
          playRuleTick(ctx, nextScore)
        }
      }
    }

    if (!reducedMotion) {
      if (isLocked !== nextLocked) {
        void puckControls.start({
          rotate: nextLocked ? [0, -6, 0] : [0, 6, 0],
          scale: upgradedToStrong ? [1, 1.12, 1] : [1, 1.07, 1],
          transition: { duration: 0.44, ease: APPLE_EASE },
        })
      } else if (upgradedToStrong) {
        void puckControls.start({
          scale: [1, 1.11, 1],
          transition: { duration: 0.4, ease: APPLE_EASE },
        })
      }
    }

    setValue(nextValue)
  }

  const toggleVisibility = () => {
    const nextVisible = !visible
    setVisible(nextVisible)

    if (soundOn) {
      const ctx = ensureAudio()
      if (ctx) playEyeToggle(ctx, nextVisible)
    }

    if (!reducedMotion && value.length > 0) {
      void textRevealControls.start(
        nextVisible
          ? {
              opacity: [0.35, 1],
              filter: ['blur(3px)', 'blur(0px)'],
              x: [-3, 0],
              transition: { duration: 0.24, ease: APPLE_EASE },
            }
          : {
              opacity: [0.45, 1],
              filter: ['blur(2.5px)', 'blur(0px)'],
              scale: [0.992, 1],
              transition: { duration: 0.2, ease: APPLE_EASE },
            },
      )
    }
  }

  const puckX = isLocked && labelWidth > 0 ? labelWidth + 16 : 0
  const labelX = isLocked ? LABEL_OUTER_OFFSET : LABEL_UNLOCKED_X
  const transition = reducedMotion ? { duration: 0 } : APPLE_SPRING

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex w-full max-w-[320px] flex-col gap-3">
        {/* Row 1: Traceable edge-aligned header */}
        <div className="flex items-center justify-between gap-2">
          {/* Symmetric frosted pill: neutral on Good (blue lock only), softly green on Strong */}
          <label
            htmlFor={inputId}
            className={cn(
              'relative inline-flex h-9 cursor-pointer items-center rounded-full border p-1 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
              GLASS_SURFACE,
              isStrong
                ? 'border-emerald-600/35 bg-emerald-500/[0.11] dark:border-emerald-400/30 dark:bg-emerald-500/[0.14]'
                : 'border-zinc-900/16 bg-white/70 dark:border-white/14 dark:bg-zinc-900/60',
            )}
          >
            {/* Invisible spacer holds exact symmetric width on first paint */}
            <span
              aria-hidden="true"
              className="invisible whitespace-nowrap pl-[36px] pr-[8px] text-xs font-semibold tracking-tight"
            >
              <span ref={measureRef}>Password</span>
            </span>

            {/* Counter-sliding accessible Password label */}
            <motion.span
              initial={false}
              animate={{ x: labelX }}
              transition={transition}
              className={cn(
                'pointer-events-none absolute inset-y-0 left-1 z-0 flex items-center whitespace-nowrap text-xs font-semibold tracking-tight transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
                isStrong ? 'text-emerald-800 dark:text-emerald-300' : 'text-zinc-800 dark:text-zinc-100',
              )}
            >
              Password
            </motion.span>

            {/* Sliding lock puck (persistent wrapper keeps UseAnimations mounted smoothly) */}
            <motion.span
              initial={false}
              animate={{ x: puckX }}
              transition={transition}
              className="pointer-events-none absolute inset-y-0 left-1 z-10 flex items-center"
            >
              {/* Gold micro-sparkle flourish on reaching Strong (4/4) */}
              {celebrateKey > 0 && isStrong && !reducedMotion && (
                <span
                  key={celebrateKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
                >
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0.75 }}
                    animate={{ scale: 1.55, opacity: 0 }}
                    transition={{ duration: 0.56, ease: SPARKLE_EASE }}
                    className="absolute h-7 w-7 rounded-full border border-amber-500/80 dark:border-amber-300/80"
                  />

                  {SPARKLES.map((s) => (
                    <motion.span
                      key={s.id}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
                      animate={{
                        x: s.x,
                        y: s.y,
                        scale: [0, 1.15, 0],
                        opacity: [0, 1, 0],
                        rotate: s.rot,
                      }}
                      transition={{
                        duration: 0.68,
                        delay: s.delay,
                        ease: SPARKLE_EASE,
                        times: [0, 0.36, 1],
                      }}
                      className={cn(
                        'absolute flex items-center justify-center',
                        s.kind === 'star' ? s.color : cn('rounded-full', s.color),
                      )}
                      style={s.kind === 'dot' ? { width: s.size, height: s.size } : undefined}
                    >
                      {s.kind === 'star' && <SparkleIcon size={s.size} />}
                    </motion.span>
                  ))}
                </span>
              )}

              <motion.span
                animate={puckControls}
                className={cn(
                  'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                  isLocked
                    ? isStrong
                      ? 'border-emerald-600/70 bg-emerald-600 text-white dark:border-emerald-400/70 dark:bg-emerald-500'
                      : 'border-sky-600/70 bg-sky-600 text-white dark:border-sky-400/70 dark:bg-sky-500'
                    : 'border-zinc-900/16 bg-white text-zinc-700 dark:border-white/16 dark:bg-zinc-800 dark:text-zinc-200',
                )}
              >
                <UseAnimations
                  animation={lock}
                  size={24}
                  speed={0.85}
                  active={!isLocked}
                  strokeColor="currentColor"
                />
              </motion.span>
            </motion.span>
          </label>

          {/* Right-aligned technical status readout: tabular score + label */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'font-mono text-[11px] font-medium tabular-nums transition-colors duration-300',
                  isStrong ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-600 dark:text-zinc-400',
                )}
              >
                {score}/4
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-zinc-900/14 dark:bg-white/16" />
              <div
                aria-live="polite"
                className="relative h-5 min-w-[44px] overflow-hidden text-right leading-5"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={meta.label}
                    initial={reducedMotion ? false : { y: 6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { y: -6, opacity: 0 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: APPLE_EASE }}
                    className={cn('inline-block text-xs font-semibold leading-5', meta.text)}
                  >
                    {meta.label}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSoundOn((prev) => {
                  const next = !prev
                  if (next) {
                    const ctx = ensureAudio()
                    if (ctx) previewKeyPack(ctx, soundPack)
                  }
                  return next
                })
              }}
              aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
              className={cn(
                'inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-900/16 bg-white/75 text-zinc-700 transition-[color,background-color,border-color,transform] duration-200 hover:border-zinc-900/30 hover:text-zinc-950 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText] dark:border-white/16 dark:bg-zinc-900/65 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white',
                !soundOn && 'opacity-65',
              )}
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            {showSettings && !settingsOpen && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open options"
                className={cn(
                  'inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-900/16 bg-white/75 text-zinc-700 transition-[color,background-color,border-color,transform] duration-200 hover:border-zinc-900/30 hover:text-zinc-950 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText] dark:border-white/16 dark:bg-zinc-900/65 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white',
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Frosted password input with full autofill, paste & focus-visible semantics */}
        <div
          className={cn(
            'relative flex h-12 items-center gap-2 rounded-xl border px-3 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[CanvasText]',
            GLASS_SURFACE,
            isStrong
              ? 'border-emerald-600/45 bg-emerald-500/[0.07] dark:border-emerald-400/40 dark:bg-emerald-500/[0.1]'
              : cn('bg-white/78 dark:bg-zinc-900/68', meta.border),
          )}
        >
          <motion.input
            id={inputId}
            name="new-password"
            type={visible ? 'text' : 'password'}
            value={value}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onFocus={() => {
              if (soundOn && soundPack === 'cozy') ensureAudio()
            }}
            onPointerDown={() => {
              if (soundOn && soundPack === 'cozy') ensureAudio()
            }}
            onChange={(e) => handleChange(e.target.value)}
            animate={textRevealControls}
            placeholder="Create password..."
            autoComplete="new-password"
            enterKeyHint="done"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="none"
            required
            minLength={8}
            pattern={PASSWORD_PATTERN}
            aria-describedby={showChecks ? rulesId : undefined}
            className={cn(
              'w-full bg-transparent text-sm placeholder:text-zinc-500 focus:outline-none dark:placeholder:text-zinc-400',
              isStrong
                ? 'text-emerald-950 transition-colors duration-500 dark:text-emerald-50'
                : 'text-zinc-900 transition-colors duration-500 dark:text-white',
            )}
          />
          <button
            type="button"
            onClick={toggleVisibility}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className={cn(
              'flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[CanvasText]',
              isStrong
                ? 'text-emerald-800/80 hover:bg-emerald-500/14 hover:text-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-500/18 dark:hover:text-emerald-200'
                : 'text-zinc-600 hover:bg-zinc-900/8 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white',
            )}
          >
            <span className="pointer-events-none flex items-center justify-center">
              <UseAnimations
                animation={visibility3}
                size={24}
                speed={1.6}
                active={!visible}
                strokeColor="currentColor"
              />
            </span>
          </button>
        </div>

        {/* Row 3: Accessible strength meter (4px scale segments) */}
        <div
          role="meter"
          aria-label="Password strength"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={score}
          aria-valuetext={`${meta.label}, ${score} of 4 requirements met`}
          className="grid grid-cols-4 gap-2"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-1 overflow-hidden rounded-full bg-zinc-900/12 dark:bg-white/12"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: idx < score ? 1 : 0 }}
                transition={
                  reducedMotion ? { duration: 0 } : { ...BAR_SPRING, delay: idx * 0.025 }
                }
                style={{ transformOrigin: 'left center' }}
                className={cn(
                  'h-full w-full rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                  meta.bar,
                )}
              />
            </div>
          ))}
        </div>

        {/* Row 4: Semantic rule buttons (hover, focus, or tap) + inline animated roll-down hint */}
        {showChecks && (
          <div
            onMouseLeave={() => setHoveredRuleId(null)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') clearRulesState()
            }}
            className="flex flex-col gap-2"
          >
            <ul id={rulesId} aria-label="Password requirements" className="flex flex-wrap gap-2">
              {checks.map((c) => {
                const isActive = activeRuleId === c.id
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={isActive ? hintId : undefined}
                      onMouseEnter={() => setHoveredRuleId(c.id)}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(':focus-visible')) {
                          setFocusedRuleId(c.id)
                        }
                      }}
                      onClick={() => {
                        if (pinnedRuleId === c.id) {
                          setPinnedRuleId(null)
                          setHoveredRuleId(null)
                        } else {
                          setPinnedRuleId(c.id)
                        }
                      }}
                      onBlur={() => setFocusedRuleId((curr) => (curr === c.id ? null : curr))}
                      className={cn(
                        'inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium leading-none backdrop-blur-md transition-[color,background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText]',
                        c.ok
                          ? isActive
                            ? 'border-emerald-600/55 bg-emerald-500/18 text-emerald-800 dark:border-emerald-400/55 dark:bg-emerald-500/20 dark:text-emerald-200'
                            : 'border-emerald-600/35 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/14 dark:text-emerald-300'
                          : isActive
                            ? 'border-zinc-900/28 bg-white/88 text-zinc-950 dark:border-white/28 dark:bg-zinc-800/85 dark:text-white'
                            : 'border-zinc-900/16 bg-white/62 text-zinc-700 dark:border-white/14 dark:bg-zinc-900/55 dark:text-zinc-300',
                      )}
                    >
                      <motion.span
                        initial={false}
                        animate={{ scale: c.ok ? 1 : 0.9 }}
                        transition={reducedMotion ? { duration: 0 } : BAR_SPRING}
                        className="inline-flex shrink-0"
                        aria-hidden="true"
                      >
                        {c.ok ? (
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        ) : (
                          <Circle className="h-2.5 w-2.5 opacity-60" strokeWidth={2} />
                        )}
                      </motion.span>
                      <span>{c.label}</span>
                      <span className="sr-only">{c.ok ? ', met' : ', not met'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <AnimatePresence initial={false}>
              {activeCheck && (
                <motion.div
                  key="rule-hint-drawer"
                  initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={
                    reducedMotion ? { duration: 0 } : { duration: 0.24, ease: APPLE_EASE }
                  }
                  className="overflow-hidden"
                >
                  <div
                    id={hintId}
                    role="region"
                    aria-label={`${activeCheck.label} requirement details`}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
                      GLASS_SURFACE,
                      isStrong
                        ? 'border-emerald-600/25 bg-emerald-500/[0.08] text-emerald-950 dark:border-emerald-400/22 dark:bg-emerald-500/[0.12] dark:text-emerald-100'
                        : 'border-zinc-900/12 bg-white/78 text-zinc-800 dark:border-white/12 dark:bg-zinc-900/68 dark:text-zinc-100',
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activeCheck.id}
                        initial={reducedMotion ? false : { y: 4, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={reducedMotion ? { opacity: 0 } : { y: -4, opacity: 0 }}
                        transition={
                          reducedMotion ? { duration: 0 } : { duration: 0.16, ease: APPLE_EASE }
                        }
                        className="flex w-full items-center justify-between gap-2"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              activeCheck.ok ? 'bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-500',
                            )}
                          />
                          <span>{activeCheck.hint}</span>
                        </span>
                        <span
                          className={cn(
                            'font-mono text-[10px] font-semibold uppercase tracking-wide',
                            activeCheck.ok
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-zinc-600 dark:text-zinc-400',
                          )}
                        >
                          {activeCheck.ok ? 'Met' : 'Needed'}
                        </span>
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Optional settings panel using identical two-radius & single-shadow tokens */}
      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="pw-refined-settings"
            initial={reducedMotion ? false : { opacity: 0, x: 12, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.97 }}
            transition={reducedMotion ? { duration: 0 } : APPLE_SPRING}
            className={cn(
              'w-full max-w-[208px] shrink-0 rounded-xl border border-zinc-900/12 bg-white/78 p-4 dark:border-white/12 dark:bg-zinc-900/72',
              GLASS_SURFACE,
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-400" />
                <span>Options</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowChecks(true)
                    setSoundOn(true)
                    setSoundPack('cozy')
                  }}
                  aria-label="Reset options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-900/8 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[CanvasText] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close options"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-900/8 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[CanvasText] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowChecks((v) => {
                    if (v) clearRulesState()
                    return !v
                  })
                }}
                aria-pressed={showChecks}
                className={cn(
                  'flex-1 cursor-pointer rounded-full border py-1.5 text-xs font-medium transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText]',
                  showChecks
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                    : 'border-zinc-900/16 text-zinc-700 dark:border-white/16 dark:text-zinc-300',
                )}
              >
                Rules
              </button>
              <button
                type="button"
                  onClick={() => {
                    setSoundOn((prev) => {
                      const next = !prev
                      if (next) {
                        const ctx = ensureAudio()
                        if (ctx) previewKeyPack(ctx, soundPack)
                      }
                      return next
                    })
                  }}
                  aria-pressed={soundOn}
                  className={cn(
                    'flex-1 cursor-pointer rounded-full border py-1.5 text-xs font-medium transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText]',
                    soundOn
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/16 text-zinc-700 dark:border-white/16 dark:text-zinc-300',
                  )}
                >
                  Sound
                </button>
              </div>

              <div className="mt-3 border-t border-zinc-900/10 pt-3 dark:border-white/10">
                <div className="mb-2 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  <span>Key SFX</span>
                  <span className="font-mono normal-case tracking-normal">
                    {SOUND_PACKS.find((p) => p.id === soundPack)?.label}
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Typing sound effect"
                  className="grid grid-cols-2 gap-2"
                >
                  {SOUND_PACKS.map((pack) => {
                    const active = soundPack === pack.id
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setSoundPack(pack.id)
                          setSoundOn(true)
                          const ctx = ensureAudio()
                          if (ctx) previewKeyPack(ctx, pack.id)
                        }}
                        className={cn(
                          'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border py-1 text-[11px] font-medium transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[CanvasText]',
                          pack.sampled && 'col-span-2',
                          active
                            ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                            : 'border-zinc-900/14 bg-white/55 text-zinc-700 hover:border-zinc-900/28 dark:border-white/14 dark:bg-zinc-900/45 dark:text-zinc-300 dark:hover:border-white/28',
                        )}
                      >
                        {pack.sampled && <AudioLines className="h-3 w-3 shrink-0 opacity-80" />}
                        {pack.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PasswordStrengthRefined

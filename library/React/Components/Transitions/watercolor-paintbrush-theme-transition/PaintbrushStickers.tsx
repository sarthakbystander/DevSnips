import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type StickerSize = 'sm' | 'md' | 'lg' | 'xl'
export type StickerVariant = 'cartoon' | 'stars' | 'kawaii' | 'comic'

export type StickerKind =
  | 'star'
  | 'sparkle'
  | 'heart'
  | 'bolt'
  | 'twinkle'
  | 'cloud'
  | 'burst'
  | 'smileStar'

export interface StickerStop {
  at: number
  slot: 0 | 1 | 2 | 3
  baseSize: number
  driftX: number
  driftY: number
  spin: number
}

export const STICKER_SIZE_OPTIONS: { id: StickerSize; label: string; multiplier: number }[] = [
  { id: 'sm', label: 'S', multiplier: 0.72 },
  { id: 'md', label: 'M', multiplier: 1.0 },
  { id: 'lg', label: 'L', multiplier: 1.38 },
  { id: 'xl', label: 'XL', multiplier: 1.82 },
]

export const STICKER_VARIANT_OPTIONS: { id: StickerVariant; label: string }[] = [
  { id: 'cartoon', label: 'Cartoon' },
  { id: 'stars', label: 'Stars' },
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'comic', label: 'Comic' },
]

const VARIANT_SETS: Record<
  StickerVariant,
  { kind: StickerKind; color: string; accent: string }[]
> = {
  cartoon: [
    { kind: 'star', color: '#facc15', accent: '#fef08a' },
    { kind: 'heart', color: '#fb7185', accent: '#fecdd3' },
    { kind: 'bolt', color: '#38bdf8', accent: '#bae6fd' },
    { kind: 'sparkle', color: '#a78bfa', accent: '#ddd6fe' },
  ],
  stars: [
    { kind: 'star', color: '#facc15', accent: '#fef9c3' },
    { kind: 'sparkle', color: '#fde047', accent: '#ffffff' },
    { kind: 'twinkle', color: '#38bdf8', accent: '#e0f2fe' },
    { kind: 'star', color: '#fb923c', accent: '#ffedd5' },
  ],
  kawaii: [
    { kind: 'smileStar', color: '#fde047', accent: '#fef9c3' },
    { kind: 'heart', color: '#f472b6', accent: '#fbcfe8' },
    { kind: 'cloud', color: '#bae6fd', accent: '#f0f9ff' },
    { kind: 'sparkle', color: '#c4b5fd', accent: '#ede9fe' },
  ],
  comic: [
    { kind: 'burst', color: '#ef4444', accent: '#fde047' },
    { kind: 'bolt', color: '#facc15', accent: '#ffffff' },
    { kind: 'star', color: '#38bdf8', accent: '#e0f2fe' },
    { kind: 'burst', color: '#a855f7', accent: '#f5d0fe' },
  ],
}

export function getStickerForSlot(variant: StickerVariant, slot: 0 | 1 | 2 | 3) {
  return VARIANT_SETS[variant][slot]
}

export function getStickerMultiplier(size: StickerSize): number {
  return STICKER_SIZE_OPTIONS.find((o) => o.id === size)?.multiplier ?? 1.0
}

/**
 * Evenly spaced trail stops (0..1 along ZIGZAG_STROKE_PATH).
 * Driven strictly from the brush animation's `eased` progress so stickers never desync.
 */
export const STICKER_TRAIL_STOPS: StickerStop[] = [
  { at: 0.04, slot: 0, baseSize: 32, driftX: 28, driftY: -32, spin: 38 },
  { at: 0.10, slot: 3, baseSize: 26, driftX: -24, driftY: 26, spin: -42 },
  { at: 0.16, slot: 1, baseSize: 28, driftX: 20, driftY: -38, spin: -22 },
  { at: 0.22, slot: 2, baseSize: 30, driftX: -28, driftY: -26, spin: 32 },
  { at: 0.29, slot: 0, baseSize: 34, driftX: 26, driftY: 30, spin: -48 },
  { at: 0.35, slot: 3, baseSize: 26, driftX: -22, driftY: -34, spin: 54 },
  { at: 0.42, slot: 1, baseSize: 30, driftX: 24, driftY: -30, spin: 20 },
  { at: 0.48, slot: 2, baseSize: 28, driftX: -26, driftY: 28, spin: -30 },
  { at: 0.55, slot: 0, baseSize: 34, driftX: 22, driftY: 32, spin: 44 },
  { at: 0.61, slot: 3, baseSize: 28, driftX: -24, driftY: -32, spin: -52 },
  { at: 0.68, slot: 1, baseSize: 30, driftX: 26, driftY: -28, spin: -18 },
  { at: 0.74, slot: 2, baseSize: 28, driftX: -28, driftY: 26, spin: 36 },
  { at: 0.81, slot: 0, baseSize: 32, driftX: 20, driftY: -36, spin: -40 },
  { at: 0.87, slot: 3, baseSize: 26, driftX: -22, driftY: -28, spin: 48 },
  { at: 0.92, slot: 1, baseSize: 28, driftX: 24, driftY: 24, spin: 22 },
]

/**
 * Snappy pop-in and vanish animation strictly derived from `eased` progress:
 * elastic pop overshoot -> brief float -> clean shrink & disappear.
 */
export function updateStickerElement(
  el: HTMLSpanElement | null,
  eased: number,
  stop: StickerStop,
  compact = false,
) {
  if (!el) return
  const age = eased - stop.at
  // Crisp short lifetime so stickers POP in and vanish cleanly right behind the brush
  const life = 0.14
  if (age <= 0 || age >= life) {
    el.style.opacity = '0'
    el.style.transform = 'translate(-50%, -50%) scale(0)'
    return
  }

  const p = age / life
  let scale: number
  if (p < 0.22) {
    // Fast pop overshoot
    scale = (p / 0.22) * 1.32
  } else if (p < 0.42) {
    // Settle snap
    scale = 1.32 - ((p - 0.22) / 0.2) * 0.3
  } else {
    // Clean shrink-pop vanish
    const out = (p - 0.42) / 0.58
    scale = Math.max(0, 1.02 * (1 - out * out))
  }

  const opacity = p < 0.12 ? p / 0.12 : p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.38) : 1
  const driftScale = compact ? 0.55 : 1
  const dx = stop.driftX * driftScale * Math.pow(p, 0.7)
  const dy = stop.driftY * driftScale * Math.pow(p, 0.7)
  const rot = stop.spin * p

  el.style.opacity = `${opacity}`
  el.style.transform = `translate(-50%, -50%) translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotate(${rot}deg)`
}

/**
 * Die-cut vinyl sticker SVGs with crisp white outer border, bold `#18181b` cartoon ink
 * outline, and cel-shaded specular highlights.
 */
export function CartoonStickerIcon({
  kind,
  color,
  accent,
  className,
}: {
  kind: StickerKind
  color: string
  accent: string
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]', className)}
      aria-hidden="true"
    >
      {kind === 'star' && (
        <g>
          <path
            d="M24 5.5 L29.4 16.8 L41.8 18.4 L32.6 27 L34.9 39.2 L24 33.2 L13.1 39.2 L15.4 27 L6.2 18.4 L18.6 16.8 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="7.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 5.5 L29.4 16.8 L41.8 18.4 L32.6 27 L34.9 39.2 L24 33.2 L13.1 39.2 L15.4 27 L6.2 18.4 L18.6 16.8 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 8.8 L27.6 16.4 L18.4 19.6 L11.4 19.4 Z"
            fill={accent}
            opacity="0.7"
          />
          <path
            d="M17.5 18.5 L22.2 10.6"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.92"
          />
        </g>
      )}

      {kind === 'smileStar' && (
        <g>
          <path
            d="M24 5.5 L29.6 16.8 L41.8 18.5 L32.6 27 L34.9 39.2 L24 33.2 L13.1 39.2 L15.4 27 L6.2 18.5 L18.4 16.8 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="7.2"
            strokeLinejoin="round"
          />
          <path
            d="M24 5.5 L29.6 16.8 L41.8 18.5 L32.6 27 L34.9 39.2 L24 33.2 L13.1 39.2 L15.4 27 L6.2 18.5 L18.4 16.8 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse cx="17.8" cy="26.2" rx="2.4" ry="1.5" fill="#fb7185" opacity="0.7" />
          <ellipse cx="30.2" cy="26.2" rx="2.4" ry="1.5" fill="#fb7185" opacity="0.7" />
          <circle cx="20.2" cy="22.8" r="1.9" fill="#18181b" />
          <circle cx="27.8" cy="22.8" r="1.9" fill="#18181b" />
          <path
            d="M21.4 26.6 Q24 29 26.6 26.6"
            stroke="#18181b"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="19.6" cy="22.1" r="0.65" fill="#ffffff" />
          <circle cx="27.2" cy="22.1" r="0.65" fill="#ffffff" />
        </g>
      )}

      {kind === 'sparkle' && (
        <g>
          <path
            d="M24 5 C25.5 16.5 31.5 22.5 43 24 C31.5 25.5 25.5 31.5 24 43 C22.5 31.5 16.5 25.5 5 24 C16.5 22.5 22.5 16.5 24 5 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="6.8"
            strokeLinejoin="round"
          />
          <path
            d="M24 5 C25.5 16.5 31.5 22.5 43 24 C31.5 25.5 25.5 31.5 24 43 C22.5 31.5 16.5 25.5 5 24 C16.5 22.5 22.5 16.5 24 5 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="4.2" fill={accent} />
          <circle cx="22.8" cy="22.8" r="1.6" fill="#ffffff" />
        </g>
      )}

      {kind === 'heart' && (
        <g>
          <path
            d="M24 40 C13 32.5 6 25.4 6 16.6 C6 10.8 10.6 6.8 16.2 6.8 C19.8 6.8 22.4 8.6 24 11.4 C25.6 8.6 28.2 6.8 31.8 6.8 C37.4 6.8 42 10.8 42 16.6 C42 25.4 35 32.5 24 40 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path
            d="M24 40 C13 32.5 6 25.4 6 16.6 C6 10.8 10.6 6.8 16.2 6.8 C19.8 6.8 22.4 8.6 24 11.4 C25.6 8.6 28.2 6.8 31.8 6.8 C37.4 6.8 42 10.8 42 16.6 C42 25.4 35 32.5 24 40 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse cx="15" cy="14.5" rx="3.4" ry="2.1" transform="rotate(-32 15 14.5)" fill={accent} />
          <circle cx="12.6" cy="18.6" r="1.4" fill="#ffffff" opacity="0.9" />
        </g>
      )}

      {kind === 'bolt' && (
        <g>
          <path
            d="M27.5 4.5 L9.5 26.5 H22.8 L19.5 43.5 L38.5 21 H24.8 L27.5 4.5 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 4.5 L9.5 26.5 H22.8 L19.5 43.5 L38.5 21 H24.8 L27.5 4.5 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M23.5 11.5 L15.5 22.2 H21.2"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />
        </g>
      )}

      {kind === 'twinkle' && (
        <g>
          <path
            d="M24 6 L28 19.6 L41.5 24 L28 28.4 L24 42 L20 28.4 L6.5 24 L20 19.6 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="6.4"
            strokeLinejoin="round"
          />
          <path
            d="M24 6 L28 19.6 L41.5 24 L28 28.4 L24 42 L20 28.4 L6.5 24 L20 19.6 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3" fill={accent} />
        </g>
      )}

      {kind === 'cloud' && (
        <g>
          <path
            d="M14.5 34 H34.5 C39.2 34 42.5 30.8 42.5 26.5 C42.5 22.6 39.6 19.6 35.8 19.2 C34.8 13.8 30.2 10 24.6 10 C19.4 10 15.1 13.4 13.8 18.2 C9.2 18.8 5.5 22.4 5.5 26.8 C5.5 31 9.2 34 14.5 34 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="6.8"
            strokeLinejoin="round"
          />
          <path
            d="M14.5 34 H34.5 C39.2 34 42.5 30.8 42.5 26.5 C42.5 22.6 39.6 19.6 35.8 19.2 C34.8 13.8 30.2 10 24.6 10 C19.4 10 15.1 13.4 13.8 18.2 C9.2 18.8 5.5 22.4 5.5 26.8 C5.5 31 9.2 34 14.5 34 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M17.2 18.2 C18.8 14.8 21.8 13.4 25.2 13.4"
            stroke={accent}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.95"
          />
        </g>
      )}

      {kind === 'burst' && (
        <g>
          <path
            d="M24 3 L28.4 12.2 L38.6 8.2 L35.8 18.2 L45 22.8 L35.8 28 L39.2 38.2 L29 34.8 L24 44.5 L19 34.8 L8.8 38.2 L12.2 28 L3 22.8 L12.2 18.2 L9.4 8.2 L19.6 12.2 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M24 3 L28.4 12.2 L38.6 8.2 L35.8 18.2 L45 22.8 L35.8 28 L39.2 38.2 L29 34.8 L24 44.5 L19 34.8 L8.8 38.2 L12.2 28 L3 22.8 L12.2 18.2 L9.4 8.2 L19.6 12.2 Z"
            fill={color}
            stroke="#18181b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M24 11 L26.6 17.6 L33.4 15.8 L31.2 21.8 L37 24 L31.2 26.8 L33.2 32.8 L26.6 30.8 L24 36.8 L21.4 30.8 L14.8 32.8 L16.8 26.8 L11 24 L16.8 21.8 L14.6 15.8 L21.4 17.6 Z"
            fill={accent}
          />
        </g>
      )}
    </svg>
  )
}

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { Expand, Moon, Paintbrush, Sparkles, Sun } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type ThemeMode = 'light' | 'dark'

export interface PaintbrushSwitchThemeTransitionProps {
  /** Initial theme displayed in the preview stage */
  defaultTheme?: ThemeMode
  /** Duration of the zigzag brush sweep in seconds */
  duration?: number
  /** Callback when a theme switch finishes */
  onThemeChange?: (theme: ThemeMode) => void
  /** Optional handler to trigger a real full-viewport theme transition */
  onFullscreenToggle?: (nextTheme: ThemeMode) => void
  /** Compact mode for gallery cards */
  compact?: boolean
  className?: string
}

/**
 * Zigzag Looney Tunes paint stroke path in normalized 1000x600 coordinates:
 * Starts top-right -> sweeps left -> curves down & sweeps right ->
 * curves down & sweeps left -> curves down & sweeps right to bottom-right.
 */
const ZIGZAG_STROKE_PATH = [
  'M 1090 42',
  'C 820 68, 320 96, -30 132',
  'C -105 140, -105 224, -15 226',
  'C 290 232, 740 218, 1020 258',
  'C 1105 270, 1105 344, 1015 352',
  'C 720 378, 280 392, -30 418',
  'C -110 426, -110 508, -15 512',
  'C 320 526, 740 502, 1100 578',
].join(' ')

const VIEWBOX_W = 1000
const VIEWBOX_H = 600

/**
 * Smooth easing with gentle deceleration around the U-turn sweeps.
 */
function easePaintStroke(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

/**
 * Detailed, cel-shaded classic 1930s/Cuphead/Looney-Tunes white cartoon gloved hand
 * gripping a flat beechwood paintbrush. Layered with back palm & thumb, detailed brush
 * (wood grain, crimped ferrule, rivets, individual bristle tufts, wet paint drips),
 * and front sculpted 4-finger grip with rolled flared cuff and 3 classic dart stitches.
 */
export function CartoonGlovePaintbrush({
  paintColor,
  strokeColor,
  className,
}: {
  paintColor: string
  strokeColor: string
  className?: string
}) {
  const uid = useId().replace(/:/g, '')
  const woodGradId = `wood-${uid}`
  const woodBandId = `band-${uid}`
  const metalGradId = `metal-${uid}`
  const gloveMainId = `glove-main-${uid}`
  const gloveCuffId = `glove-cuff-${uid}`
  const fingerGradId = `finger-${uid}`
  const bristleGradId = `bristle-${uid}`

  return (
    <svg
      viewBox="0 0 340 310"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'select-none drop-shadow-[0_22px_34px_rgba(0,0,0,0.48)]',
        className,
      )}
      aria-hidden="true"
    >
      <defs>
        {/* Warm turned beechwood handle gradient */}
        <linearGradient id={woodGradId} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="22%" stopColor="#d97706" />
          <stop offset="48%" stopColor="#f59e0b" />
          <stop offset="76%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>

        {/* Vintage crimson collar stripe on handle */}
        <linearGradient id={woodBandId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="35%" stopColor="#dc2626" />
          <stop offset="65%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>

        {/* Brushed chrome ferrule */}
        <linearGradient id={metalGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#71717a" />
          <stop offset="20%" stopColor="#e4e4e7" />
          <stop offset="38%" stopColor="#ffffff" />
          <stop offset="56%" stopColor="#a1a1aa" />
          <stop offset="82%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#52525b" />
        </linearGradient>

        {/* Volumetric white glove shading (warm ivory-to-cool-slate shadow) */}
        <radialGradient id={gloveMainId} cx="0.34" cy="0.28" r="0.82">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#f4f4f6" />
          <stop offset="84%" stopColor="#e2e3e9" />
          <stop offset="100%" stopColor="#c9cbd4" />
        </radialGradient>

        {/* Rolled cuff shading */}
        <linearGradient id={gloveCuffId} x1="0.1" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#eff0f4" />
          <stop offset="88%" stopColor="#d5d7df" />
          <stop offset="100%" stopColor="#b8bbc6" />
        </linearGradient>

        {/* Rounded cylindrical finger shading */}
        <linearGradient id={fingerGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f5f5f7" />
          <stop offset="85%" stopColor="#dddfe6" />
          <stop offset="100%" stopColor="#c4c7d1" />
        </linearGradient>

        {/* Natural tan horsehair bristle gradient */}
        <linearGradient id={bristleGradId} x1="0" y1="0" x2="1" y2="0.1">
          <stop offset="0%" stopColor="#b09268" />
          <stop offset="28%" stopColor="#dfc7a2" />
          <stop offset="55%" stopColor="#e8d4b4" />
          <stop offset="82%" stopColor="#c9ab7f" />
          <stop offset="100%" stopColor="#94764c" />
        </linearGradient>
      </defs>

      {/* ==================== LAYER 1: BACK PALM & THUMB ==================== */}
      <g>
        {/* Palm shadow cup behind handle */}
        <path
          d="M140 54 C162 46 196 48 214 66 C228 80 226 114 206 130 C186 146 146 144 128 128 C114 116 114 68 140 54 Z"
          fill={`url(#${gloveMainId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />

        {/* Thumb peeking warmly around the lower-left edge of the handle */}
        <path
          d="M114 114 C96 110 82 117 82 129 C82 141 96 147 113 144 C124 142 132 137 136 130"
          fill={`url(#${fingerGradId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thumb pad highlight */}
        <path
          d="M90 122 C95 117 104 116 110 118"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.92"
        />
        {/* Subtle thumb under-shadow */}
        <path
          d="M88 134 C95 141 108 143 119 138"
          stroke="#9ca0ad"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* ==================== LAYER 2: DETAILED FLAT PAINTBRUSH ==================== */}
      <g>
        {/* Turned beechwood handle */}
        <path
          d="M128 8 C139 8 147 16 146 30 C145 48 140 72 140 98 C140 118 147 132 156 146 L100 146 C109 132 116 118 116 98 C116 72 111 48 110 30 C109 16 117 8 128 8 Z"
          fill={`url(#${woodGradId})`}
          stroke="#271408"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Classic red painted collar band above ferrule */}
        <path
          d="M107 134 C118 131 138 131 149 134 L156 146 L100 146 Z"
          fill={`url(#${woodBandId})`}
          stroke="#271408"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Wood grain curves */}
        <path
          d="M121 16 C119 32 122 44 121 56 M135 20 C137 36 134 48 135 58 M116 122 C113 128 111 131 110 133"
          stroke="#78350f"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Glossy handle bevel highlight */}
        <path
          d="M121 14 C117 18 116 28 117 42"
          stroke="#fef3c7"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Chamfered hanging hole */}
        <ellipse
          cx="128"
          cy="24"
          rx="5.2"
          ry="6"
          fill="#271408"
          stroke="#78350f"
          strokeWidth="1.8"
        />
        <path
          d="M125 20 C127 18.5 130 18.5 131 20"
          stroke="#fde68a"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Cast contact shadow from curled fingers onto the wooden handle */}
        <path
          d="M102 64 C108 62 118 62 120 66 L118 122 C114 125 106 125 102 122 Z"
          fill="#271408"
          opacity="0.22"
        />

        {/* Crimped brushed-steel ferrule */}
        <path
          d="M98 145 C98 142 101 140 105 140 H151 C155 140 158 142 158 145 L168 189 H88 L98 145 Z"
          fill={`url(#${metalGradId})`}
          stroke="#18181b"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Sweeping metallic specular glint */}
        <motion.path
          d="M114 142 L126 142 L120 187 L108 187 Z"
          fill="#ffffff"
          opacity="0.4"
          animate={{ x: [-14, 28, -14], opacity: [0.08, 0.48, 0.08] }}
          transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Embossed ferrule crimp ridges */}
        <path d="M96 155 H160" stroke="#3f3f46" strokeWidth="2.4" opacity="0.65" />
        <path d="M96 157.5 H160" stroke="#ffffff" strokeWidth="1.2" opacity="0.65" />
        <path d="M93 169 H163" stroke="#3f3f46" strokeWidth="2.4" opacity="0.65" />
        <path d="M93 171.5 H163" stroke="#ffffff" strokeWidth="1.2" opacity="0.65" />
        <path d="M90 181 H166" stroke="#3f3f46" strokeWidth="2" opacity="0.55" />

        {/* Three domed metal rivets with tiny highlights */}
        {[106, 128, 150].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={162.5} r="2.8" fill="#27272a" />
            <circle cx={cx - 0.8} cy={161.6} r="0.9" fill="#f4f4f5" />
          </g>
        ))}

        {/* Shadow cast by ferrule rim onto bristles */}
        <path d="M89 189 H167 L170 198 H86 Z" fill="#18181b" opacity="0.22" />

        {/* Flexible layered bristle bundle */}
        <motion.g
          animate={{ skewX: [-4.5, 4.5, -4.5], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '128px 189px' }}
        >
          {/* Main bristle silhouette */}
          <path
            d="M88 189 H168 L188 255 C191 266 181 276 170 272 C164 269 158 279 149 278 C141 277 138 267 129 270 C120 273 116 286 106 283 C97 280 95 268 87 271 C77 274 66 266 70 254 L88 189 Z"
            fill={`url(#${bristleGradId})`}
            stroke="#18181b"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Individual sculpted bristle strand separations */}
          <path
            d="M100 191 L82 256 M112 191 L98 262 M125 191 L118 265 M138 191 L142 263 M151 191 L162 258 M161 191 L176 254"
            stroke="#7c5f38"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Lighter dry-bristle highlight strands */}
          <path
            d="M106 193 L91 240 M131 193 L129 242 M156 193 L169 240"
            stroke="#f5e6cc"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Thick wet paint dipped across the bristle tips */}
          <path
            d="M77 229 C86 237 95 224 106 233 C117 241 128 225 141 235 C154 244 166 227 179 235 L188 255 C191 266 181 276 170 272 C164 269 158 279 149 278 C141 277 138 267 129 270 C120 273 116 286 106 283 C97 280 95 268 87 271 C77 274 66 266 70 254 L77 229 Z"
            fill={paintColor}
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Glossy wet-paint meniscus sheen highlights */}
          <path
            d="M84 244 C82 252 84 259 89 261 M121 246 C119 254 123 260 128 260 M162 246 C164 253 169 258 175 256"
            stroke={paintColor === '#09090b' ? '#52525b' : '#ffffff'}
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Primary viscous hanging paint drop */}
          <motion.path
            d="M106 282 C106 282 115 294 106 299 C97 294 106 282 106 282 Z"
            fill={paintColor}
            stroke={strokeColor}
            strokeWidth="2.4"
            animate={{ y: [0, 5, 0], scaleY: [1, 1.24, 1], scaleX: [1, 0.88, 1] }}
            transition={{ duration: 0.44, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '106px 282px' }}
          />

          {/* Secondary smaller droplet trailing off right lobe */}
          <motion.circle
            cx="150"
            cy="283"
            r="3.8"
            fill={paintColor}
            stroke={strokeColor}
            strokeWidth="2"
            animate={{ y: [0, 11, 0], opacity: [0.95, 0.15, 0.95], scale: [1, 0.6, 1] }}
            transition={{ duration: 0.64, repeat: Infinity, ease: 'easeIn', delay: 0.18 }}
          />
        </motion.g>
      </g>

      {/* ==================== LAYER 3: MICKEY-STYLE GLOVED HAND (FRONT) ==================== */}
      <motion.g
        animate={{ scaleY: [1, 1.022, 1], rotate: [-0.9, 1.1, -0.9] }}
        transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '220px 92px' }}
      >
        {/* Flared outer wrist cuff (classic puffy cartoon glove collar) */}
        <path
          d="M234 52 C254 36 286 33 302 45 C318 57 322 92 314 118 C306 142 280 150 252 141 C240 137 232 130 226 120 L234 52 Z"
          fill={`url(#${gloveCuffId})`}
          stroke="#18181b"
          strokeWidth="4.4"
          strokeLinejoin="round"
        />

        {/* Slimmed 3D hollow wrist cavity angled along the cuff opening */}
        <ellipse
          cx="301"
          cy="94"
          rx="12.5"
          ry="34"
          transform="rotate(9 301 94)"
          fill="#27272a"
          stroke="#18181b"
          strokeWidth="3.6"
        />
        <ellipse
          cx="303.5"
          cy="95.5"
          rx="6.8"
          ry="22"
          transform="rotate(9 303.5 95.5)"
          fill="#09090b"
          opacity="0.72"
        />

        {/* Rolled padded cuff band divider + highlight */}
        <path
          d="M254 44 C272 58 278 102 260 142"
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M262 50 C276 62 282 96 270 128"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.78"
        />
        {/* Subtle cuff fold crease */}
        <path
          d="M242 126 C248 134 256 138 265 139"
          stroke="#9ca0ad"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Convex plump back of hand seamlessly blending into knuckles */}
        <path
          d="M150 51 C174 37 218 39 242 54 C258 65 262 96 254 118 C246 138 218 148 188 144 C168 141 154 134 148 122 L150 51 Z"
          fill={`url(#${gloveMainId})`}
          stroke="#18181b"
          strokeWidth="4.4"
          strokeLinejoin="round"
        />

        {/* Soft lower cel-shade band on the back of the hand */}
        <path
          d="M158 120 C182 134 222 136 244 122 C249 118 252 110 253 102 C250 118 242 132 226 139 C206 146 174 143 156 130 Z"
          fill="#c4c7d1"
          opacity="0.58"
        />

        {/* Crisp upper specular highlight across the knuckles */}
        <path
          d="M167 56 C185 47 214 48 232 57"
          stroke="#ffffff"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.92"
        />

        {/* Three iconic tapered classic cartoon glove dart stitches */}
        <path
          d="M174 71 Q202 64 232 61"
          stroke="#18181b"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M176 92 Q208 90 240 90"
          stroke="#18181b"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <path
          d="M174 112 Q204 118 234 121"
          stroke="#18181b"
          strokeWidth="4.6"
          strokeLinecap="round"
        />

        {/* --- Sculpted overlapping 4-finger grip with clean knuckle transitions --- */}

        {/* Index finger (top) */}
        <path
          d="M164 49 C144 46 120 46 106 50 C96 53 94 64 100 71 C106 77 128 76 162 73"
          fill={`url(#${fingerGradId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M108 55 C124 51 144 51 157 53"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.92"
        />

        {/* Middle finger (fullest, reaches furthest left) */}
        <path
          d="M162 70 C140 68 114 68 100 72 C90 75 88 86 96 93 C104 100 128 99 162 96"
          fill={`url(#${fingerGradId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M103 77 C120 73 142 73 157 75"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.92"
        />
        {/* Soft inter-finger contact shadows */}
        <path d="M104 70 H152" stroke="#b5b9c6" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />

        {/* Ring finger */}
        <path
          d="M162 92 C142 91 118 91 104 95 C94 98 93 109 101 115 C109 121 132 120 162 116"
          fill={`url(#${fingerGradId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M107 100 C122 96 142 96 155 98"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path d="M108 93 H152" stroke="#b5b9c6" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />

        {/* Pinky finger (bottom, shorter & tucked) */}
        <path
          d="M162 113 C146 112 124 113 112 117 C103 120 103 130 111 135 C120 140 142 139 164 134"
          fill={`url(#${fingerGradId})`}
          stroke="#18181b"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M116 121 C128 118 144 118 156 120"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.82"
        />
      </motion.g>
    </svg>
  )
}

/**
 * Animates a zigzag stroke path length & tracks the gloved paintbrush
 * right along the exact leading tip. Includes an initial pop-grow animation
 * so pressing the brush icon makes it grow bigger before sweeping!
 */
function useZigzagStrokeAnimation({
  isActive,
  duration,
  scoped,
  containerRef,
  maskPathRef,
  coverRectRef,
  brushWrapRef,
  onComplete,
}: {
  isActive: boolean
  duration: number
  scoped: boolean
  containerRef: React.RefObject<HTMLDivElement | null>
  maskPathRef: React.RefObject<SVGPathElement | null>
  coverRectRef: React.RefObject<SVGRectElement | null>
  brushWrapRef: React.RefObject<HTMLDivElement | null>
  onComplete?: () => void
}) {
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!isActive) return

    let rafId = 0
    let done = false
    const totalMs = Math.max(400, duration * 1000)
    const startTime = performance.now()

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
      const rawT = Math.min(1, (now - startTime) / totalMs)
      const eased = easePaintStroke(rawT)
      const drawLen = eased * length

      maskPath.style.strokeDasharray = `${length}`
      maskPath.style.strokeDashoffset = `${length - drawLen}`

      // Guarantee 100% corner coverage on the final 10% so nothing snaps/flashes
      if (coverRect) {
        const fillT = Math.max(0, (rawT - 0.88) / 0.12)
        coverRect.style.opacity = `${fillT}`
      }

      if (brushWrap) {
        const pt = maskPath.getPointAtLength(drawLen)
        const prev = maskPath.getPointAtLength(Math.max(0, drawLen - 18))
        const rect = container.getBoundingClientRect()

        const xPx = (pt.x / VIEWBOX_W) * rect.width
        const yPx = (pt.y / VIEWBOX_H) * rect.height

        const dx = pt.x - prev.x
        const goingLeft = dx <= 0
        const baseTilt = goingLeft ? 24 : -24
        const wobble = Math.sin(rawT * Math.PI * 9) * 7
        const tilt = baseTilt + wobble
        const bobY = Math.sin(rawT * Math.PI * 12) * (scoped ? 4 : 9)

        // Juicy pop-grow as the brush launches in from the button click
        const growT = Math.min(1, rawT / 0.14)
        const brushScale =
          growT < 1
            ? 0.3 + 0.82 * Math.sin(growT * Math.PI * 0.5)
            : 1.12 - Math.min(0.12, (rawT - 0.14) * 0.6)

        brushWrap.style.transform = `translate3d(${xPx}px, ${yPx + bobY}px, 0) translate(-42%, -86%) scale(${brushScale}) rotate(${tilt}deg)`
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick)
      } else if (!done) {
        done = true
        onCompleteRef.current?.()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isActive, duration, scoped, containerRef, maskPathRef, coverRectRef, brushWrapRef])
}

/**
 * Full-viewport overlay that uses backdrop-filter invert(1) hue-rotate(180deg)
 * clipped to the live zigzag SVG mask so EVERY REAL component underneath visibly
 * turns black <-> white directly under the gloved paintbrush bristles!
 */
export function PaintbrushWipeOverlay({
  isActive,
  targetTheme,
  duration = 1.9,
  onComplete,
}: {
  isActive: boolean
  targetTheme: ThemeMode
  duration?: number
  onComplete?: () => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const maskPathRef = useRef<SVGPathElement>(null)
  const coverRectRef = useRef<SVGRectElement>(null)
  const brushWrapRef = useRef<HTMLDivElement>(null)

  const uid = useId().replace(/:/g, '')
  const maskId = `paintbrush-mask-${uid}`

  useZigzagStrokeAnimation({
    isActive,
    duration,
    scoped: false,
    containerRef,
    maskPathRef,
    coverRectRef,
    brushWrapRef,
    onComplete,
  })

  const isPaintingLight = targetTheme === 'light'
  const brushPaintFill = isPaintingLight ? '#fafafa' : '#09090b'
  const brushPaintStroke = isPaintingLight ? '#d4d4d8' : '#27272a'
  const filterValue = 'invert(1) hue-rotate(180deg)'

  if (!isActive) return null

  const content = (
    <div
      ref={containerRef}
      key={`live-zigzag-${targetTheme}`}
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {/* SVG mask definition scaled via objectBoundingBox for cross-browser HTML masking */}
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
                ref={maskPathRef}
                d={ZIGZAG_STROKE_PATH}
                fill="none"
                stroke="white"
                strokeWidth="272"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            {/* Guarantees 100% seamless corner coverage right before theme handoff */}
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

      {/* Crisp HTML backdrop-filter layer matching the real target theme */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backdropFilter: filterValue,
          WebkitBackdropFilter: filterValue,
          maskImage: `url(#${maskId})`,
          WebkitMaskImage: `url(#${maskId})`,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
      />

      {/* Undistorted Mickey-glove paintbrush locked to the stroke tip */}
      <div
        ref={brushWrapRef}
        className="absolute top-0 left-0 w-48 will-change-transform sm:w-60 md:w-72"
        style={{
          transform: 'translate3d(110%, 0%, 0) translate(-42%, -86%) scale(0.3) rotate(24deg)',
        }}
      >
        <CartoonGlovePaintbrush
          paintColor={brushPaintFill}
          strokeColor={brushPaintStroke}
          className="h-auto w-full"
        />
      </div>
    </div>
  )

  if (typeof document !== 'undefined') {
    return createPortal(content, document.body)
  }

  return content
}

/**
 * Reusable inner card surface so the dual-layer scoped reveal literally paints
 * the real UI elements underneath from light <-> dark with zero blank wall.
 */
function PreviewCardSurface({
  theme,
  compact,
  animating,
  onTrigger,
  onFullscreenToggle,
}: {
  theme: ThemeMode
  compact: boolean
  animating: boolean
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
      {/* Mini UI header */}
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
            {isDark ? 'Midnight Mode' : 'Daylight Mode'}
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
          Zigzag Glove
        </span>
      </div>

      {/* Center copy */}
      <div className={cn(compact ? 'mt-5' : 'mt-9')}>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium opacity-65">
          <Sparkles className="h-3 w-3" />
          Looney Tunes Brush Wipe
        </div>
        <h3
          className={cn(
            'mt-1.5 font-semibold tracking-tight',
            compact ? 'text-lg leading-snug' : 'text-2xl leading-tight sm:text-3xl',
          )}
        >
          {isDark ? 'Paint it crisp white.' : 'Paint it ink black.'}
        </h3>
        {!compact && (
          <p className="mt-2 max-w-md text-sm opacity-70">
            Watch the gloved cartoon brush paint straight across the live UI —
            transforming every badge, button, and line of text right under the
            bristles.
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div
        className={cn(
          'flex flex-wrap items-center gap-2.5',
          compact ? 'mt-5' : 'mt-8',
        )}
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          whileHover={{ y: -1 }}
          onClick={onTrigger}
          disabled={animating}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors disabled:cursor-wait',
            isDark
              ? 'bg-white text-zinc-950'
              : 'bg-zinc-950 text-white',
          )}
        >
          <Paintbrush className="h-3.5 w-3.5" />
          {animating
            ? 'Painting...'
            : isDark
              ? 'Paint to Light'
              : 'Paint to Dark'}
        </motion.button>

        {!compact && onFullscreenToggle && (
          <button
            type="button"
            onClick={() => onFullscreenToggle(isDark ? 'light' : 'dark')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors',
              isDark
                ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                : 'border-zinc-900/15 bg-zinc-900/5 text-zinc-900 hover:bg-zinc-900/10',
            )}
          >
            <Expand className="h-3.5 w-3.5" />
            Try full screen
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Interactive Paintbrush Switch Theme Transition showcase component.
 * Renders a dual-layer reveal so the gloved paintbrush visibly paints the
 * real card UI between Dark and Light mode along a zigzag path.
 */
export function PaintbrushSwitchThemeTransition({
  defaultTheme = 'dark',
  duration = 1.9,
  onThemeChange,
  onFullscreenToggle,
  compact = false,
  className,
}: PaintbrushSwitchThemeTransitionProps) {
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme)
  const [animating, setAnimating] = useState(false)
  const [pendingTheme, setPendingTheme] = useState<ThemeMode>('light')

  const containerRef = useRef<HTMLDivElement>(null)
  const maskPathRef = useRef<SVGPathElement>(null)
  const coverRectRef = useRef<SVGRectElement>(null)
  const brushWrapRef = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/:/g, '')
  const maskId = `card-brush-mask-${uid}`

  function triggerSweep() {
    if (animating) return
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setPendingTheme(next)
    setAnimating(true)
  }

  useZigzagStrokeAnimation({
    isActive: animating,
    duration,
    scoped: true,
    containerRef,
    maskPathRef,
    coverRectRef,
    brushWrapRef,
    onComplete: () => {
      setTheme(pendingTheme)
      setAnimating(false)
      onThemeChange?.(pendingTheme)
    },
  })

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
      <PreviewCardSurface
        theme={theme}
        compact={compact}
        animating={animating}
        onTrigger={triggerSweep}
        onFullscreenToggle={onFullscreenToggle}
      />

      {/* Revealed layer: target theme UI painted through the exact zigzag mask */}
      {animating && (
        <>
          {/* SVG mask definition scaled via objectBoundingBox for cross-browser card masking */}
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
                    ref={maskPathRef}
                    d={ZIGZAG_STROKE_PATH}
                    fill="none"
                    stroke="white"
                    strokeWidth="272"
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

          {/* The actual target-theme card revealed smoothly inside the brushstroke */}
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
            <PreviewCardSurface
              theme={pendingTheme}
              compact={compact}
              animating={animating}
              onTrigger={triggerSweep}
              onFullscreenToggle={onFullscreenToggle}
            />
          </div>

          {/* Mickey-style white gloved hand holding the paintbrush */}
          <div
            ref={brushWrapRef}
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-20 will-change-transform',
              compact ? 'w-28 sm:w-32' : 'w-36 sm:w-44',
            )}
            style={{
              transform: 'translate3d(110%, 0%, 0) translate(-42%, -86%) rotate(24deg)',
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

export { ZIGZAG_STROKE_PATH, VIEWBOX_W, VIEWBOX_H, easePaintStroke }
export default PaintbrushSwitchThemeTransition

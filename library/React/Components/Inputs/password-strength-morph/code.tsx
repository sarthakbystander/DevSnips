import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { Check, Eye, EyeOff, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import UseAnimations from 'react-useanimations'
import lock from 'react-useanimations/lib/lock'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface PasswordStrengthMorphProps {
  className?: string
  showSettings?: boolean
}

// Critically damped Apple-style motion curves (fluid deceleration, zero harsh overshoot)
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

// Pill geometry (padding-box coordinates with left-1 = 4px offset)
const PUCK_SIZE = 28
const PUCK_LABEL_GAP = 8
const LABEL_OUTER_OFFSET = 8 // 4px pill pad + 8px = 12px visual edge margin
const LABEL_UNLOCKED_X = PUCK_SIZE + PUCK_LABEL_GAP // 36px -> 40px from border

// Curated gold micro-sparkle burst around the lock puck on Good (blue) → Strong (green)
const SPARKLES = [
  { id: 's1', x: -16, y: -17, size: 9, delay: 0, rot: 28, color: 'text-amber-500 dark:text-amber-300', kind: 'star' },
  { id: 's2', x: 15, y: -19, size: 8, delay: 0.03, rot: -22, color: 'text-yellow-500 dark:text-yellow-300', kind: 'star' },
  { id: 's3', x: 24, y: 1, size: 7, delay: 0.05, rot: 40, color: 'text-amber-600 dark:text-amber-400', kind: 'star' },
  { id: 's4', x: 13, y: 18, size: 6, delay: 0.06, rot: -35, color: 'text-amber-500 dark:text-amber-400', kind: 'star' },
  { id: 's5', x: -18, y: 14, size: 7, delay: 0.04, rot: 18, color: 'text-yellow-500 dark:text-yellow-300', kind: 'star' },
  { id: 'd1', x: -1, y: -23, size: 3.5, delay: 0.02, rot: 0, color: 'bg-amber-500 dark:bg-amber-300', kind: 'dot' },
  { id: 'd2', x: -24, y: -2, size: 3, delay: 0.07, rot: 0, color: 'bg-yellow-500 dark:bg-yellow-300', kind: 'dot' },
] as const

function SparkleIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M6 0.4C6.45 3.65 8.35 5.55 11.6 6C8.35 6.45 6.45 8.35 6 11.6C5.55 8.35 3.65 6.45 0.4 6C3.65 5.55 5.55 3.65 6 0.4Z" />
    </svg>
  )
}

function evaluatePassword(pw: string) {
  const checks = [
    { label: '8+ chars', hint: 'At least 8 characters long', ok: pw.length >= 8 },
    { label: 'Number', hint: 'Include a digit (0–9)', ok: /\d/.test(pw) },
    { label: 'Case', hint: 'Mix uppercase & lowercase', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { label: 'Symbol', hint: 'Add a symbol (!@#$%…)', ok: /[^a-zA-Z0-9]/.test(pw) },
  ]
  const score = pw.length === 0 ? 0 : checks.filter((c) => c.ok).length
  const meta =
    score === 0
      ? {
          label: 'Empty',
          color: 'bg-zinc-300 dark:bg-zinc-700',
          ring: 'border-zinc-900/12 dark:border-white/14',
          text: 'text-zinc-500 dark:text-zinc-400',
        }
      : score === 1
        ? {
            label: 'Weak',
            color: 'bg-rose-500',
            ring: 'border-rose-500/55',
            text: 'text-rose-600 dark:text-rose-400',
          }
        : score === 2
          ? {
              label: 'Fair',
              color: 'bg-amber-500',
              ring: 'border-amber-500/55',
              text: 'text-amber-600 dark:text-amber-400',
            }
          : score === 3
            ? {
                label: 'Good',
                color: 'bg-sky-500',
                ring: 'border-sky-500/55',
                text: 'text-sky-600 dark:text-sky-400',
              }
            : {
                label: 'Strong',
                color: 'bg-emerald-500',
                ring: 'border-emerald-500/55',
                text: 'text-emerald-600 dark:text-emerald-400',
              }
  return { checks, score, meta }
}

export function PasswordStrengthMorph({
  className,
  showSettings = false,
}: PasswordStrengthMorphProps) {
  const inputId = useId()
  const hintId = useId()
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showChecks, setShowChecks] = useState(true)
  const [hoveredRule, setHoveredRule] = useState<string | null>(null)
  const [celebrateKey, setCelebrateKey] = useState(0)
  const [labelWidth, setLabelWidth] = useState(0)

  const measureRef = useRef<HTMLSpanElement>(null)
  const reducedMotion = useReducedMotion()
  const puckControls = useAnimationControls()

  const { checks, score, meta } = useMemo(() => evaluatePassword(value), [value])
  const isLocked = score >= 3
  const isStrong = score === 4
  const activeCheck = hoveredRule ? checks.find((c) => c.label === hoveredRule) ?? null : null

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

  const handleChange = (nextValue: string) => {
    const nextScore = evaluatePassword(nextValue).score
    const nextLocked = nextScore >= 3
    const upgradedToStrong = score < 4 && nextScore === 4

    if (upgradedToStrong) {
      setCelebrateKey((k) => k + 1)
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
      <div className="relative flex w-full max-w-[320px] flex-col gap-2.5">
        <div className="flex items-center justify-between px-0.5">
          {/* Symmetric frosted pill: neutral on Good (only lock turns blue), softly green on Strong */}
          <label
            htmlFor={inputId}
            className={cn(
              'relative inline-flex h-9 cursor-pointer items-center rounded-full border p-1 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
              isStrong
                ? 'border-emerald-500/35 bg-emerald-500/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-emerald-400/30 dark:bg-emerald-500/[0.14] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                : 'border-zinc-900/12 bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:border-white/12 dark:bg-zinc-900/55 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
            )}
          >
            {/* Invisible flow spacer guarantees exact symmetric width before & after measurement */}
            <span
              aria-hidden="true"
              className="invisible whitespace-nowrap pl-[36px] pr-[8px] text-xs font-semibold tracking-tight"
            >
              <span ref={measureRef}>Password</span>
            </span>

            {/* Counter-sliding Password label */}
            <motion.span
              initial={false}
              animate={{ x: labelX }}
              transition={transition}
              className={cn(
                'pointer-events-none absolute inset-y-0 left-1 z-0 flex items-center whitespace-nowrap text-xs font-semibold tracking-tight transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]',
                isStrong ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-700 dark:text-zinc-200',
              )}
            >
              Password
            </motion.span>

            {/* Sliding lock puck (persistent wrapper keeps UseAnimations smooth without remounting) */}
            <motion.span
              initial={false}
              animate={{ x: puckX }}
              transition={transition}
              className="pointer-events-none absolute inset-y-0 left-1 z-10 flex items-center"
            >
              {/* Subtle pop sparkles when upgrading from Good (blue) → Strong (green) */}
              {celebrateKey > 0 && score === 4 && !reducedMotion && (
                <span
                  key={celebrateKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
                >
                  {/* Crisp expanding gold hairline ring */}
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0.75 }}
                    animate={{ scale: 1.55, opacity: 0 }}
                    transition={{ duration: 0.56, ease: SPARKLE_EASE }}
                    className="absolute h-7 w-7 rounded-full border border-amber-400/85 dark:border-amber-300/80"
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
                  'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]',
                  isLocked
                    ? score === 4
                      ? 'border-emerald-500/80 bg-emerald-500 text-white'
                      : 'border-sky-500/80 bg-sky-500 text-white'
                    : 'border-zinc-300/90 bg-white text-zinc-600 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-300',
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

          <div className="flex items-center gap-2">
            <div
              aria-live="polite"
              className="relative h-5 min-w-[52px] overflow-hidden text-right leading-5"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={meta.label}
                  initial={reducedMotion ? false : { y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { y: -6, opacity: 0 }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.22, ease: APPLE_EASE }}
                  className={cn('inline-block text-[11px] font-semibold leading-5', meta.text)}
                >
                  {meta.label}
                </motion.span>
              </AnimatePresence>
            </div>

            {showSettings && !settingsOpen && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open options"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-zinc-900/12 bg-white/70 text-zinc-600 backdrop-blur-xl transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-white/14 dark:bg-zinc-900/65 dark:text-zinc-400 dark:hover:text-white"
              >
                <SlidersHorizontal className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Frosted Apple-style blurred password surface (softly turns green when Strong) */}
        <div
          className={cn(
            'relative flex h-12 items-center rounded-xl border px-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_16px_-6px_rgba(0,0,0,0.08)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_28px_-12px_rgba(0,0,0,0.65)]',
            isStrong
              ? 'border-emerald-500/50 bg-emerald-500/[0.06] dark:border-emerald-400/40 dark:bg-emerald-500/[0.09]'
              : cn('bg-white/75 dark:bg-zinc-900/65', meta.ring),
          )}
        >
          <input
            id={inputId}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Create password..."
            autoComplete="new-password"
            className={cn(
              'w-full bg-transparent pr-8 text-sm placeholder:text-zinc-500 focus:outline-none dark:placeholder:text-zinc-400',
              isStrong
                ? 'text-emerald-950 transition-colors duration-500 dark:text-emerald-50'
                : 'text-zinc-900 transition-colors duration-500 dark:text-white',
            )}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className={cn(
              'absolute right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-300',
              isStrong
                ? 'text-emerald-700/80 hover:bg-emerald-500/12 hover:text-emerald-800 dark:text-emerald-300/80 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-200'
                : 'text-zinc-500 hover:bg-zinc-900/6 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white',
            )}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* 4 animated strength segments */}
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-1.5 overflow-hidden rounded-full bg-zinc-300/70 backdrop-blur-sm dark:bg-zinc-800/80"
            >
              <motion.div
                initial={false}
                animate={{ scaleX: idx < score ? 1 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { ...BAR_SPRING, delay: idx * 0.025 }
                }
                style={{ transformOrigin: 'left center' }}
                className={cn(
                  'h-full w-full rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                  meta.color,
                )}
              />
            </div>
          ))}
        </div>

        {/* Rule pills with soft animated roll-down hint */}
        {showChecks && (
          <div onMouseLeave={() => setHoveredRule(null)} className="flex flex-col pt-0.5">
            <div className="flex flex-wrap gap-1.5">
              {checks.map((c) => {
                const isActive = hoveredRule === c.label
                return (
                  <span
                    key={c.label}
                    tabIndex={0}
                    aria-describedby={isActive ? hintId : undefined}
                    onMouseEnter={() => setHoveredRule(c.label)}
                    onFocus={() => setHoveredRule(c.label)}
                    onBlur={() => setHoveredRule((curr) => (curr === c.label ? null : curr))}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setHoveredRule(null)
                    }}
                    className={cn(
                      'inline-flex cursor-default items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md transition-colors duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 dark:focus-visible:outline-zinc-500',
                      c.ok
                        ? isActive
                          ? 'border-emerald-500/55 bg-emerald-500/18 text-emerald-700 dark:text-emerald-300'
                          : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                        : isActive
                          ? 'border-zinc-900/22 bg-white/85 text-zinc-900 dark:border-white/24 dark:bg-zinc-800/80 dark:text-zinc-100'
                          : 'border-zinc-900/12 bg-white/55 text-zinc-600 dark:border-white/10 dark:bg-zinc-900/45 dark:text-zinc-400',
                    )}
                  >
                    <motion.span
                      initial={false}
                      animate={{ scale: c.ok ? 1 : 0.85, opacity: c.ok ? 1 : 0.45 }}
                      transition={reducedMotion ? { duration: 0 } : BAR_SPRING}
                      className="inline-flex"
                    >
                      <Check className="h-2.5 w-2.5" />
                    </motion.span>
                    {c.label}
                  </span>
                )
              })}
            </div>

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
                  <div className="pt-1.5">
                    <div
                      id={hintId}
                      role="tooltip"
                      className={cn(
                        'flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_2px_10px_-4px_rgba(0,0,0,0.06)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_6px_18px_-8px_rgba(0,0,0,0.5)]',
                        isStrong
                          ? 'border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-500/[0.12] dark:text-emerald-100'
                          : 'border-zinc-900/10 bg-white/75 text-zinc-700 dark:border-white/10 dark:bg-zinc-900/65 dark:text-zinc-200',
                      )}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={activeCheck.label}
                          initial={reducedMotion ? false : { y: 4, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { y: -4, opacity: 0 }}
                          transition={
                            reducedMotion ? { duration: 0 } : { duration: 0.16, ease: APPLE_EASE }
                          }
                          className="flex items-center gap-1.5"
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              activeCheck.ok ? 'bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-500',
                            )}
                          />
                          <span>{activeCheck.hint}</span>
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="pw-settings"
            initial={reducedMotion ? false : { opacity: 0, x: 14, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 10, scale: 0.97 }}
            transition={reducedMotion ? { duration: 0 } : APPLE_SPRING}
            className="w-full max-w-[210px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/80 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-white">
                <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
                <span>Options</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowChecks(true)}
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

            <div className="flex gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setShowChecks((v) => {
                    if (v) setHoveredRule(null)
                    return !v
                  })
                }}
                aria-pressed={showChecks}
                className={cn(
                  'flex-1 cursor-pointer rounded-lg border py-1 font-medium transition-colors duration-200',
                  showChecks
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                    : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                )}
              >
                Rules
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PasswordStrengthMorph

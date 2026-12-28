import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, RotateCcw, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface HoldToConfirmButtonProps {
  label?: string
  doneLabel?: string
  holdDurationMs?: number
  onConfirm?: () => void
  className?: string
  showSettings?: boolean
}

type AccentId = 'rose' | 'mono' | 'indigo' | 'emerald' | 'amber'

const ACCENT_OPTIONS: { id: AccentId; label: string; swatch: string; fill: string; text: string }[] = [
  { id: 'rose', label: 'Rose', swatch: 'bg-rose-500', fill: 'bg-rose-500', text: 'text-rose-500' },
  { id: 'mono', label: 'Mono', swatch: 'bg-zinc-900 dark:bg-white', fill: 'bg-zinc-900 dark:bg-white', text: 'text-zinc-900 dark:text-white' },
  { id: 'indigo', label: 'Indigo', swatch: 'bg-indigo-500', fill: 'bg-indigo-500', text: 'text-indigo-500' },
  { id: 'emerald', label: 'Emerald', swatch: 'bg-emerald-500', fill: 'bg-emerald-500', text: 'text-emerald-500' },
  { id: 'amber', label: 'Amber', swatch: 'bg-amber-500', fill: 'bg-amber-500', text: 'text-amber-500' },
]

export function HoldToConfirmButton({
  label = 'Hold to delete',
  doneLabel = 'Deleted',
  holdDurationMs = 1200,
  onConfirm,
  className,
  showSettings = false,
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [confirmed, setConfirmed] = useState(false)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [accentId, setAccentId] = useState<AccentId>('rose')
  const [durationMs, setDurationMs] = useState(holdDurationMs)
  const [showPct, setShowPct] = useState(false)

  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const resetTimerRef = useRef<number | null>(null)

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      stopRaf()
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
    }
  }, [stopRaf])

  const startHold = () => {
    if (confirmed) return
    stopRaf()
    setHolding(true)
    startRef.current = performance.now()

    const tick = (now: number) => {
      const p = Math.min(1, (now - startRef.current) / durationMs)
      setProgress(p)
      if (p >= 1) {
        setHolding(false)
        setConfirmed(true)
        onConfirm?.()
        resetTimerRef.current = window.setTimeout(() => {
          setConfirmed(false)
          setProgress(0)
        }, 1700)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const cancelHold = () => {
    if (confirmed) return
    stopRaf()
    setHolding(false)
    setProgress(0)
  }

  const accent = ACCENT_OPTIONS.find((a) => a.id === accentId) ?? ACCENT_OPTIONS[0]

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <motion.button
          type="button"
          onPointerDown={(e) => {
            if (e.button === 0) startHold()
          }}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault()
              startHold()
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') cancelHold()
          }}
          animate={{ scale: holding ? 0.96 : confirmed ? [1, 1.05, 1] : 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
          className={cn(
            'relative inline-flex h-12 min-w-[186px] cursor-pointer items-center justify-center overflow-hidden rounded-full border px-6 text-sm font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
            confirmed
              ? 'border-emerald-500/30 bg-emerald-500 text-white shadow-[0_8px_22px_-8px_rgba(16,185,129,0.5)]'
              : 'border-zinc-300 bg-white text-zinc-900 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.1)] dark:border-white/14 dark:bg-zinc-900 dark:text-white',
          )}
        >
          {/* Base label (dark on light / white on dark) */}
          <span className="relative z-10 flex items-center gap-2">
            <AnimatePresence mode="wait" initial={false}>
              {confirmed ? (
                <motion.span
                  key="done"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 480, damping: 24 }}
                  className="flex items-center gap-2"
                >
                  <Check className="h-4 w-4" strokeWidth={2.8} />
                  <span>{doneLabel}</span>
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={2} />
                  <span>
                    {holding && showPct
                      ? `${Math.round(progress * 100)}%`
                      : label}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {/* Clipped liquid fill overlay with perfectly inverted crisp label */}
          {!confirmed && (
            <div
              aria-hidden="true"
              style={{
                clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)`,
                transition: holding ? 'none' : 'clip-path 220ms cubic-bezier(0.22,1,0.36,1)',
              }}
              className={cn(
                'pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2',
                accent.fill,
                accentId === 'mono' ? 'text-white dark:text-zinc-950' : 'text-white',
              )}
            >
              <Trash2 className="h-4 w-4" strokeWidth={2} />
              <span>
                {holding && showPct
                  ? `${Math.round(progress * 100)}%`
                  : label}
              </span>
            </div>
          )}
        </motion.button>

        {showSettings && !settingsOpen && (
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open options"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="hold-settings"
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-[230px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/80 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80"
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
                    setAccentId('rose')
                    setDurationMs(1200)
                    setShowPct(false)
                  }}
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
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Color</span>
                <div className="flex gap-1.5">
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
                          ? 'scale-115 border-zinc-900 ring-2 ring-zinc-900/20 dark:border-white'
                          : 'border-black/10 opacity-75 hover:opacity-100',
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Hold</span>
                  <span className="font-mono text-[10px]">{(durationMs / 1000).toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={2500}
                  step={100}
                  value={durationMs}
                  onChange={(e) => setDurationMs(Number(e.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowPct((v) => !v)}
                aria-pressed={showPct}
                className={cn(
                  'w-full cursor-pointer rounded-lg border py-1 text-[10px] font-medium',
                  showPct
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                    : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                )}
              >
                Show %
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default HoldToConfirmButton

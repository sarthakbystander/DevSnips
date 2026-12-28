import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { RotateCcw, Trophy, Zap } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface ReactionLightsCardProps {
  compact?: boolean
  showSettings?: boolean
  className?: string
}

type Phase = 'idle' | 'counting' | 'ready' | 'done' | 'false'

export function ReactionLightsCard({ compact = false, className }: ReactionLightsCardProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [lit, setLit] = useState(0)
  const [ms, setMs] = useState<number | null>(null)
  const [best, setBest] = useState<number | null>(null)

  const timersRef = useRef<number[]>([])
  const startRef = useRef(0)

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const start = useCallback(() => {
    clearTimers()
    setPhase('counting')
    setLit(0)
    setMs(null)

    for (let i = 1; i <= 5; i++) {
      const t = window.setTimeout(() => {
        setLit(i)
      }, i * 480)
      timersRef.current.push(t)
    }

    const goDelay = 5 * 480 + 700 + Math.random() * 1900
    const goTimer = window.setTimeout(() => {
      setLit(0)
      setPhase('ready')
      startRef.current = performance.now()
    }, goDelay)
    timersRef.current.push(goTimer)
  }, [])

  const handleTap = useCallback(() => {
    if (phase === 'idle' || phase === 'done' || phase === 'false') {
      start()
      return
    }
    if (phase === 'counting') {
      clearTimers()
      setLit(0)
      setPhase('false')
      return
    }
    if (phase === 'ready') {
      const elapsed = Math.round(performance.now() - startRef.current)
      setMs(elapsed)
      setBest((b) => (b === null ? elapsed : Math.min(b, elapsed)))
      setPhase('done')
    }
  }, [phase, start])

  const reset = useCallback(() => {
    clearTimers()
    setPhase('idle')
    setLit(0)
    setMs(null)
  }, [])

  return (
    <div
      className={cn(
        'relative select-none rounded-3xl border border-zinc-200/80 bg-zinc-50/95 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/90',
        compact ? 'w-[272px]' : 'w-[310px]',
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
          <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            F1 Lights
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {best !== null && (
            <span className="flex items-center gap-1 rounded-full bg-zinc-200/75 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <Trophy className="h-2.5 w-2.5" />
              {best}ms
            </span>
          )}
          <button
            type="button"
            onClick={reset}
            aria-label="Reset timer"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 motion-reduce:transition-none"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Light gantry + tap target */}
      <motion.button
        type="button"
        onPointerDown={handleTap}
        animate={phase === 'false' ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          'flex w-full flex-col items-center justify-center rounded-2xl border p-4 transition active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 motion-reduce:transition-none',
          phase === 'ready'
            ? 'border-emerald-500/50 bg-emerald-500/10'
            : phase === 'false'
              ? 'border-rose-500/40 bg-rose-500/10'
              : 'border-zinc-200/80 bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-900',
        )}
      >
        <div className="mb-4 flex items-center gap-2.5">
          {[1, 2, 3, 4, 5].map((n) => {
            const on = lit >= n
            return (
              <div
                key={n}
                className="flex flex-col gap-1.5 rounded-lg bg-zinc-950/90 p-1.5 ring-1 ring-white/10"
              >
                <span
                  className={cn(
                    'h-4 w-4 rounded-full transition-all duration-75',
                    on
                      ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                      : 'bg-zinc-800',
                  )}
                />
                <span
                  className={cn(
                    'h-4 w-4 rounded-full transition-all duration-75',
                    on
                      ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                      : 'bg-zinc-800',
                  )}
                />
              </div>
            )
          })}
        </div>

        <span
          className={cn(
            'text-2xl font-bold tabular-nums tracking-tight',
            phase === 'ready'
              ? 'text-emerald-600 dark:text-emerald-400'
              : phase === 'false'
                ? 'text-rose-500'
                : 'text-white',
          )}
        >
          {phase === 'idle' && 'Start'}
          {phase === 'counting' && 'Wait'}
          {phase === 'ready' && 'GO!'}
          {phase === 'false' && 'Early'}
          {phase === 'done' && ms !== null && `${ms} ms`}
        </span>
      </motion.button>
    </div>
  )
}

export default ReactionLightsCard

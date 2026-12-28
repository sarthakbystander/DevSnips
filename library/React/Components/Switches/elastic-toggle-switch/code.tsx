import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Moon, RotateCcw, SlidersHorizontal, Sun, X } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface ElasticToggleSwitchProps {
  defaultChecked?: boolean
  checked?: boolean
  onChange?: (checked: boolean) => void
  className?: string
  showSettings?: boolean
}

type AccentId = 'emerald' | 'mono' | 'blue' | 'indigo' | 'rose'
type SizeId = 'sm' | 'md' | 'lg'

const ACCENT_OPTIONS: { id: AccentId; label: string; swatch: string; activeBg: string }[] = [
  { id: 'emerald', label: 'Emerald', swatch: 'bg-emerald-500', activeBg: 'bg-emerald-500' },
  { id: 'mono', label: 'Mono', swatch: 'bg-zinc-900 dark:bg-white', activeBg: 'bg-zinc-900 dark:bg-white' },
  { id: 'blue', label: 'Blue', swatch: 'bg-blue-500', activeBg: 'bg-blue-500' },
  { id: 'indigo', label: 'Indigo', swatch: 'bg-indigo-500', activeBg: 'bg-indigo-500' },
  { id: 'rose', label: 'Rose', swatch: 'bg-rose-500', activeBg: 'bg-rose-500' },
]

const SIZE_MAP: Record<SizeId, { track: string; thumb: number; pad: number; travel: number }> = {
  sm: { track: 'h-7 w-13', thumb: 22, pad: 3, travel: 24 },
  md: { track: 'h-9 w-[68px]', thumb: 28, pad: 4, travel: 32 },
  lg: { track: 'h-12 w-[88px]', thumb: 38, pad: 5, travel: 40 },
}

export function ElasticToggleSwitch({
  defaultChecked = false,
  checked: controlledChecked,
  onChange,
  className,
  showSettings = false,
}: ElasticToggleSwitchProps) {
  const isControlled = controlledChecked !== undefined
  const [internalChecked, setInternalChecked] = useState(defaultChecked)
  const checked = isControlled ? controlledChecked : internalChecked
  const [pressed, setPressed] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [accentId, setAccentId] = useState<AccentId>('emerald')
  const [sizeId, setSizeId] = useState<SizeId>('md')
  const [showIcons, setShowIcons] = useState(true)
  const [iconStyle, setIconStyle] = useState<'check' | 'theme'>('check')

  const startXRef = useRef<number | null>(null)
  const size = SIZE_MAP[sizeId]
  const accent = ACCENT_OPTIONS.find((a) => a.id === accentId) ?? ACCENT_OPTIONS[0]

  const commit = (next: boolean) => {
    if (!isControlled) setInternalChecked(next)
    onChange?.(next)
  }

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startXRef.current = e.clientX
    setPressed(true)
  }

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (startXRef.current === null) return
    const dx = e.clientX - startXRef.current
    setDragOffset(Math.max(-14, Math.min(14, dx * 0.45)))
  }

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    const dx = startXRef.current !== null ? e.clientX - startXRef.current : 0
    startXRef.current = null
    setPressed(false)
    setDragOffset(0)

    if (Math.abs(dx) > 12) {
      commit(dx > 0)
    } else {
      commit(!checked)
    }
  }

  const thumbWidth = pressed ? size.thumb + Math.round(size.thumb * 0.28) : size.thumb
  const thumbX = checked
    ? size.travel - (pressed ? Math.round(size.thumb * 0.28) : 0) + dragOffset * 0.35
    : dragOffset * 0.35

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex items-center gap-4">
        {/* Elastic switch using role="switch" with full keyboard/pointer support */}
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label="Elastic toggle"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              commit(!checked)
            }
          }}
          className={cn(
            'relative flex shrink-0 cursor-pointer items-center rounded-full p-0 transition-colors duration-250 outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
            size.track,
            checked
              ? accent.activeBg
              : 'border border-zinc-300/90 bg-zinc-200/90 shadow-inner dark:border-white/10 dark:bg-zinc-800',
          )}
        >
          <motion.span
            animate={{
              width: thumbWidth,
              x: size.pad + thumbX,
            }}
            transition={{
              type: 'spring',
              stiffness: 520,
              damping: 26,
              mass: 0.7,
            }}
            style={{ height: size.thumb }}
            className={cn(
              'flex items-center justify-center rounded-full border border-zinc-300/70 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.14)] dark:border-transparent',
              checked && accentId === 'mono' && 'dark:bg-zinc-950',
            )}
          >
            {showIcons && (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={checked ? 'on' : 'off'}
                  initial={{ scale: 0.4, opacity: 0, rotate: -35 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.4, opacity: 0, rotate: 35 }}
                  transition={{ duration: 0.16 }}
                  className={cn(
                    'flex items-center justify-center',
                    checked
                      ? accentId === 'mono'
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-zinc-900'
                      : 'text-zinc-600',
                  )}
                >
                  {iconStyle === 'theme' ? (
                    checked ? (
                      <Moon className="h-3.5 w-3.5" strokeWidth={2.4} />
                    ) : (
                      <Sun className="h-3.5 w-3.5" strokeWidth={2.4} />
                    )
                  ) : checked ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : (
                    <X className="h-3 w-3" strokeWidth={2.6} />
                  )}
                </motion.span>
              </AnimatePresence>
            )}
          </motion.span>
        </button>

        {/* Morphing state readout */}
        <div className="relative h-5 min-w-[36px] overflow-hidden text-sm font-medium text-zinc-700 dark:text-zinc-200">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={checked ? 'on' : 'off'}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="inline-block"
            >
              {checked ? 'On' : 'Off'}
            </motion.span>
          </AnimatePresence>
        </div>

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
            key="switch-settings"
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
                  onClick={() => {
                    setAccentId('emerald')
                    setSizeId('md')
                    setShowIcons(true)
                    setIconStyle('check')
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

              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Size</span>
                <div className="flex rounded-lg border border-zinc-900/8 bg-zinc-900/[0.04] p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                  {(['sm', 'md', 'lg'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSizeId(s)}
                      className={cn(
                        'cursor-pointer rounded-md px-2.5 py-0.5 font-medium uppercase',
                        sizeId === s
                          ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 dark:text-zinc-400',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowIcons((v) => !v)}
                  aria-pressed={showIcons}
                  className={cn(
                    'flex-1 cursor-pointer rounded-lg border py-1 text-[10px] font-medium',
                    showIcons
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  Icons
                </button>
                <button
                  type="button"
                  onClick={() => setIconStyle((s) => (s === 'check' ? 'theme' : 'check'))}
                  className="flex-1 cursor-pointer rounded-lg border border-zinc-900/10 py-1 text-[10px] font-medium text-zinc-600 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-300 dark:hover:text-white"
                >
                  {iconStyle === 'check' ? 'Check / X' : 'Sun / Moon'}
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ElasticToggleSwitch

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  Command,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface MorphingSearchPillProps {
  className?: string
  showSettings?: boolean
}

const QUICK_ITEMS = [
  { label: 'Mac Volume', icon: Volume2, tag: 'Slider' },
  { label: '3D Brush', icon: Palette, tag: 'Transition' },
  { label: 'Island Timer', icon: Sparkles, tag: 'Widget' },
]

export function MorphingSearchPill({
  className,
  showSettings = false,
}: MorphingSearchPillProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 80)
      return () => window.clearTimeout(t)
    }
  }, [open])

  const filtered = QUICK_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="relative flex flex-col items-center">
        <div className="relative flex items-center gap-2">
          <motion.div
            initial={false}
            animate={{ width: open ? 270 : 44 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
            className={cn(
              'relative flex h-11 shrink-0 items-center overflow-hidden rounded-full border border-zinc-300/90 bg-white shadow-[0_4px_14px_-6px_rgba(0,0,0,0.1)] backdrop-blur-xl dark:border-white/14 dark:bg-zinc-900 dark:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.65)]',
              open ? 'px-3.5' : 'justify-center',
            )}
          >
            {open ? (
              <>
                <Search className="h-4 w-4 shrink-0 text-zinc-400" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setOpen(false)
                      setQuery('')
                    }
                  }}
                  placeholder="Search components..."
                  className="mx-2.5 w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-500 focus:outline-none dark:text-white dark:placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setQuery('')
                  }}
                  aria-label="Close search"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-900/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open search"
                className="flex h-full w-full cursor-pointer items-center justify-center text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-200 dark:hover:text-white dark:focus-visible:outline-white"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </motion.div>

          {!open && (
            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-300/90 bg-zinc-100/90 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:border-white/12 dark:bg-zinc-900 dark:text-zinc-400">
              <Command className="h-2.5 w-2.5" />K
            </span>
          )}

          {showSettings && !settingsOpen && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open options"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:text-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown results (out of flow so the pill never shifts vertically) */}
        <AnimatePresence>
          {open && showSuggestions && (
            <motion.div
              key="search-results"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-full z-20 mt-2 w-[270px] overflow-hidden rounded-2xl border border-zinc-300/90 bg-white/95 p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/12 dark:bg-zinc-900/95 dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]"
            >
              {filtered.length === 0 ? (
                <p className="px-3 py-2.5 text-center text-xs text-zinc-400">
                  No matches
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon
                  return (
                    <motion.button
                      key={item.label}
                      type="button"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      onClick={() => setQuery(item.label)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors hover:bg-zinc-900/[0.05] dark:hover:bg-white/[0.06]"
                    >
                      <span className="flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-100">
                        <Icon className="h-3.5 w-3.5 text-zinc-400" />
                        {item.label}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                        {item.tag}
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </motion.button>
                  )
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="search-settings"
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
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
                  onClick={() => setShowSuggestions(true)}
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

            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              aria-pressed={showSuggestions}
              className={cn(
                'w-full cursor-pointer rounded-lg border py-1 text-[10px] font-medium',
                showSuggestions
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
              )}
            >
              Results List
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MorphingSearchPill

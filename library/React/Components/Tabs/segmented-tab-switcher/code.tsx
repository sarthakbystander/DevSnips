import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Code2, Eye, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface SegmentedTabSwitcherProps {
  className?: string
  showSettings?: boolean
}

const TABS = [
  {
    id: 'preview',
    label: 'Preview',
    icon: Eye,
    content: 'Smooth liquid pill spring with crisp blur crossfade.',
  },
  {
    id: 'motion',
    label: 'Motion',
    icon: Sparkles,
    content: 'Shared layoutId indicator glides seamlessly across tabs.',
  },
  {
    id: 'code',
    label: 'Code',
    icon: Code2,
    content: 'Accessible tablist with arrow-key focus navigation.',
  },
] as const

type TabId = (typeof TABS)[number]['id']

export function SegmentedTabSwitcher({
  className,
  showSettings = false,
}: SegmentedTabSwitcherProps) {
  const layoutId = useId()
  const [active, setActive] = useState<TabId>('preview')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [showIcons, setShowIcons] = useState(true)
  const [showContent, setShowContent] = useState(true)
  const [pillStyle, setPillStyle] = useState<'soft' | 'solid'>('soft')

  const activeTab = TABS.find((t) => t.id === active) ?? TABS[0]

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex w-full max-w-[340px] flex-col items-center gap-3">
        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="View mode"
            onKeyDown={(e) => {
              const idx = TABS.findIndex((t) => t.id === active)
              if (e.key === 'ArrowRight') {
                e.preventDefault()
                setActive(TABS[(idx + 1) % TABS.length].id)
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault()
                setActive(TABS[(idx - 1 + TABS.length) % TABS.length].id)
              }
            }}
            className="inline-flex items-center rounded-full border border-zinc-300/80 bg-zinc-200/70 p-1 backdrop-blur-md dark:border-white/12 dark:bg-white/[0.06]"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = tab.id === active
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActive(tab.id)}
                  className={cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white',
                    isActive
                      ? pillStyle === 'solid'
                        ? 'text-white dark:text-zinc-950'
                        : 'text-zinc-900 dark:text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`tab-pill-${layoutId}`}
                      transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                      className={cn(
                        'absolute inset-0 rounded-full',
                        pillStyle === 'solid'
                          ? 'bg-zinc-900 shadow-sm dark:bg-white'
                          : 'border border-zinc-300/70 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-zinc-800',
                      )}
                    />
                  )}
                  {showIcons && <Icon className="relative z-10 h-3.5 w-3.5" />}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>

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

        {showContent && (
          <div className="relative flex min-h-[54px] w-full items-center justify-center overflow-hidden rounded-2xl border border-zinc-300/80 bg-white px-4 py-3 text-center text-xs text-zinc-700 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.06)] dark:border-white/12 dark:bg-zinc-900/70 dark:text-zinc-300">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={activeTab.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                transition={{ duration: 0.18 }}
              >
                {activeTab.content}
              </motion.p>
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="tabs-settings"
            initial={{ opacity: 0, x: 16, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-[220px] shrink-0 rounded-2xl border border-zinc-900/10 bg-white/80 p-3.5 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80"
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
                    setShowIcons(true)
                    setShowContent(true)
                    setPillStyle('soft')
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

            <div className="space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Style</span>
                <div className="flex rounded-lg border border-zinc-900/8 bg-zinc-900/[0.04] p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                  {(['soft', 'solid'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPillStyle(st)}
                      className={cn(
                        'cursor-pointer rounded-md px-2 py-0.5 font-medium capitalize',
                        pillStyle === st
                          ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 dark:text-zinc-400',
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setShowIcons((v) => !v)}
                  aria-pressed={showIcons}
                  className={cn(
                    'flex-1 cursor-pointer rounded-lg border py-1 font-medium',
                    showIcons
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  Icons
                </button>
                <button
                  type="button"
                  onClick={() => setShowContent((v) => !v)}
                  aria-pressed={showContent}
                  className={cn(
                    'flex-1 cursor-pointer rounded-lg border py-1 font-medium',
                    showContent
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : 'border-zinc-900/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400',
                  )}
                >
                  Panel
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SegmentedTabSwitcher

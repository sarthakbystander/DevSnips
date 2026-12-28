import { useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import {
  Compass,
  Folder,
  Home,
  Mail,
  Music,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Terminal,
  X,
} from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface MagneticDockProps {
  className?: string
  showSettings?: boolean
}

const DOCK_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, color: 'from-zinc-700 to-zinc-900 dark:from-zinc-100 dark:to-zinc-300', iconCls: 'text-white dark:text-zinc-900' },
  { id: 'safari', label: 'Explore', icon: Compass, color: 'from-sky-400 to-blue-600', iconCls: 'text-white' },
  { id: 'mail', label: 'Mail', icon: Mail, color: 'from-blue-500 to-indigo-600', iconCls: 'text-white' },
  { id: 'music', label: 'Music', icon: Music, color: 'from-rose-400 to-pink-600', iconCls: 'text-white' },
  { id: 'files', label: 'Files', icon: Folder, color: 'from-amber-400 to-orange-500', iconCls: 'text-white' },
  { id: 'term', label: 'Terminal', icon: Terminal, color: 'from-emerald-500 to-teal-700', iconCls: 'text-white' },
  { id: 'prefs', label: 'Settings', icon: Settings, color: 'from-slate-500 to-slate-700', iconCls: 'text-white' },
]

function DockIcon({
  item,
  mouseX,
  magnification,
  active,
  onSelect,
}: {
  item: (typeof DOCK_ITEMS)[number]
  mouseX: MotionValue<number>
  magnification: number
  active: boolean
  onSelect: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const Icon = item.icon

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }
    return val - bounds.x - bounds.width / 2
  })

  const sizeRaw = useTransform(distance, [-110, 0, 110], [42, 42 + magnification, 42])
  const size = useSpring(sizeRaw, { mass: 0.14, stiffness: 220, damping: 16 })

  return (
    <div className="relative flex flex-col items-center">
      <motion.button
        ref={ref}
        type="button"
        style={{ width: size, height: size }}
        onClick={onSelect}
        whileTap={{ scale: 0.88 }}
        aria-label={item.label}
        title={item.label}
        className={cn(
          'flex cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-b shadow-[0_3px_10px_-3px_rgba(0,0,0,0.2)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.55)] dark:focus-visible:outline-white',
          item.color,
        )}
      >
        <Icon className={cn('h-[48%] w-[48%]', item.iconCls)} strokeWidth={2} />
      </motion.button>
      <span
        aria-hidden="true"
        className={cn(
          'mt-1 h-1 w-1 rounded-full transition-opacity duration-200',
          active ? 'bg-zinc-900 opacity-100 dark:bg-white' : 'opacity-0',
        )}
      />
    </div>
  )
}

export function MagneticDock({
  className,
  showSettings = false,
}: MagneticDockProps) {
  const mouseX = useMotionValue(Infinity)
  const [activeId, setActiveId] = useState('home')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [magnification, setMagnification] = useState(22)

  return (
    <div
      className={cn(
        'flex w-full select-none flex-col items-center justify-center gap-6 md:flex-row',
        className,
      )}
    >
      <div className="flex items-end gap-2.5">
        <nav
          aria-label="Application dock"
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex h-[68px] items-end gap-2 rounded-3xl border border-zinc-300/90 bg-white/95 px-3 pt-2.5 pb-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/14 dark:bg-zinc-900/80 dark:shadow-[0_20px_50px_-18px_rgba(0,0,0,0.8)]"
        >
          {DOCK_ITEMS.map((item) => (
            <DockIcon
              key={item.id}
              item={item}
              mouseX={mouseX}
              magnification={magnification}
              active={activeId === item.id}
              onSelect={() => setActiveId(item.id)}
            />
          ))}
        </nav>

        {showSettings && !settingsOpen && (
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open options"
            className="mb-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/70 text-zinc-500 transition-colors hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {showSettings && settingsOpen && (
          <motion.aside
            key="dock-settings"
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
                  onClick={() => setMagnification(22)}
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

            <div className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                <span>Zoom</span>
                <span className="font-mono text-[10px]">+{magnification}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={34}
                step={2}
                value={magnification}
                onChange={(e) => setMagnification(Number(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-white"
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MagneticDock

import { useCallback, useState } from 'react'
import { motion } from 'motion/react'
import { Bomb, Flag, RotateCcw } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface MiniMinesCardProps {
  compact?: boolean
  showSettings?: boolean
  className?: string
}

const SIZE = 5
const MINES = 4

interface Cell {
  mine: boolean
  revealed: boolean
  flagged: boolean
  adj: number
}

function makeBoard(): Cell[] {
  const cells: Cell[] = Array.from({ length: SIZE * SIZE }, () => ({
    mine: false,
    revealed: false,
    flagged: false,
    adj: 0,
  }))

  let placed = 0
  while (placed < MINES) {
    const idx = Math.floor(Math.random() * cells.length)
    if (!cells[idx].mine) {
      cells[idx].mine = true
      placed++
    }
  }

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && cells[nr * SIZE + nc].mine) {
            count++
          }
        }
      }
      cells[r * SIZE + c].adj = count
    }
  }
  return cells
}

export function MiniMinesCard({ compact = false, className }: MiniMinesCardProps) {
  const [board, setBoard] = useState<Cell[]>(() => makeBoard())
  const [flagMode, setFlagMode] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const reset = useCallback(() => {
    setBoard(makeBoard())
    setStatus('playing')
  }, [])

  const reveal = useCallback(
    (idx: number) => {
      if (status !== 'playing') return
      setBoard((prev) => {
        const next = prev.map((c) => ({ ...c }))
        const cell = next[idx]
        if (cell.revealed) return prev

        if (flagMode) {
          cell.flagged = !cell.flagged
          return next
        }

        if (cell.flagged) return prev

        if (cell.mine) {
          next.forEach((c) => {
            if (c.mine) c.revealed = true
          })
          setStatus('lost')
          return next
        }

        // Flood fill zeros
        const queue = [idx]
        while (queue.length) {
          const cur = queue.shift()!
          if (next[cur].revealed) continue
          next[cur].revealed = true
          if (next[cur].adj === 0) {
            const r = Math.floor(cur / SIZE)
            const c = cur % SIZE
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = r + dr
                const nc = c + dc
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                  const nIdx = nr * SIZE + nc
                  if (!next[nIdx].revealed && !next[nIdx].mine) queue.push(nIdx)
                }
              }
            }
          }
        }

        const safeLeft = next.filter((c) => !c.mine && !c.revealed).length
        if (safeLeft === 0) setStatus('won')
        return next
      })
    },
    [flagMode, status],
  )

  const flags = board.filter((c) => c.flagged).length

  return (
    <div
      className={cn(
        'relative select-none rounded-3xl border border-zinc-200/80 bg-zinc-50/95 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/90',
        compact ? 'w-[264px]' : 'w-[300px]',
        className,
      )}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Mini Mines
          </span>
          <span className="rounded-full bg-zinc-200/75 px-2 py-0.5 text-[10px] font-medium tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {status === 'won' ? 'Clear' : status === 'lost' ? 'Boom' : `${MINES - flags}`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            aria-label="Toggle flag mode"
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 motion-reduce:transition-none',
              flagMode
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100',
            )}
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="New board"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 motion-reduce:transition-none"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-5 gap-1.5 rounded-2xl border border-zinc-200/70 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
        {board.map((cell, idx) => (
          <motion.button
            key={idx}
            type="button"
            onClick={() => reveal(idx)}
            whileTap={{ scale: 0.9 }}
            className={cn(
              'flex aspect-square items-center justify-center rounded-lg text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 motion-reduce:transition-none',
              cell.revealed
                ? cell.mine
                  ? 'bg-rose-500/15 text-rose-500'
                  : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-200'
                : 'border border-zinc-200/90 bg-zinc-50 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80',
            )}
          >
            {cell.revealed ? (
              cell.mine ? (
                <Bomb className="h-3.5 w-3.5" />
              ) : cell.adj > 0 ? (
                cell.adj
              ) : null
            ) : cell.flagged ? (
              <Flag className="h-3.5 w-3.5 text-amber-500" />
            ) : null}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export default MiniMinesCard

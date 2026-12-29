import { Draw } from '@/features/catalyst/components/Draw'
import type { CreditEntry } from '@/lib/api/credits'
import { formatShortDate } from '@/lib/format'

import { balanceLine, type BalanceLine } from './balance-line'

function anchor(x: number): string {
  if (x === 0) return ''
  return x === 100 ? '-translate-x-full' : '-translate-x-1/2'
}

function DateLabels({ labels }: { labels: BalanceLine['labels'] }): JSX.Element {
  return (
    <>
      {labels.map((l, i) => (
        <span
          key={l.x}
          className={`absolute whitespace-nowrap ${anchor(l.x)} ${i === 1 || i === 2 ? 'hidden @md:block' : ''}`}
          style={{ left: `${l.x}%` }}
        >
          {i === 3 ? 'Today' : formatShortDate(l.date)}
        </span>
      ))}
    </>
  )
}

function StepLine({ path }: { path: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="cat-fill absolute inset-0 size-full overflow-visible"
      aria-hidden
    >
      <path
        d={path}
        fill="none"
        stroke="#e04a3d"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The balance as a step line: up when credits arrive, down when an order holds them. */
export function BalanceChart({ history }: { history: CreditEntry[] }): JSX.Element | null {
  const line = balanceLine(history)
  if (!line) return null
  return (
    <Draw
      name="balance"
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-[11px] text-[var(--cat-ink-3)] tabular-nums"
    >
      <div className="flex h-[150px] flex-col justify-between text-right leading-none">
        {[line.max, line.max / 2, 0].map(v => (
          <span key={v}>{v.toLocaleString('en-US')}</span>
        ))}
      </div>
      <div className="relative my-[5px] mr-1.5 h-[140px]" role="img" aria-label="Balance over time">
        {['top-0', 'top-1/2', 'top-full'].map(y => (
          <div
            key={y}
            className={`absolute inset-x-0 border-t border-[var(--cat-border-soft)] ${y}`}
          />
        ))}
        <StepLine path={line.path} />
        <span
          className="cat-late absolute right-0 size-[9px] translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e04a3d] ring-2 ring-[var(--cat-card)]"
          style={{ top: `${line.endY}%` }}
        />
      </div>
      <span />
      <div className="relative mt-1.5 h-4">
        <DateLabels labels={line.labels} />
      </div>
    </Draw>
  )
}
